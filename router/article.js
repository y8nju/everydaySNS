const express = require('express');
const path = require('path');
const { ObjectId } = require('mongodb');

const articles = require('../collections/articles');
const { requireAuth, asyncHandler } = require('../middleware/auth');
const { createDiskUpload, safeUnlinkStatic, sanitizeSegment } = require('../middleware/upload');

const router = express.Router();

router.use(requireAuth);

const upload = createDiskUpload('post', (req, file) => {
	const safeName = sanitizeSegment(file.originalname);
	return `${Date.now()}_${safeName}`;
});

function isArticleOwner(article, user) {
	if (!article || !user) {
		return false;
	}
	if (article.writerdata && user._id) {
		return String(article.writerdata) === String(user._id);
	}
	return article.writerId === user.id;
}

function buildAttachUrls(userId, files) {
	const userSegment = sanitizeSegment(userId);
	return (files || []).map((file) => `/images/post/${userSegment}/${file.filename}`);
}

function unlinkArticleFiles(attachs, userId) {
	const allowedSubDir = path.join('post', sanitizeSegment(userId));
	const list = Array.isArray(attachs) ? attachs : attachs ? [attachs] : [];
	for (const imgUrl of list) {
		safeUnlinkStatic(imgUrl, allowedSubDir);
	}
}

router.get('/', (req, res) => res.redirect('/article/home'));

router.get(
	'/home',
	asyncHandler(async (req, res) => {
		const user = req.session.authUser;
		const allPosts = (await articles.findAll()) || [];
		const postList = allPosts.filter(
			(post) => post.type === 'public' || (post.writerInfo && post.writerInfo.id === user.id)
		);
		return res.render('home', { user, postList });
	})
);

router.post(
	'/upload',
	upload.array('attaches'),
	asyncHandler(async (req, res) => {
		const user = req.session.authUser;
		const attachs = buildAttachUrls(user.id, req.files);
		const articleData = {
			writerId: user.id,
			writerName: user.name,
			writerImage: user.image,
			writerdata: new ObjectId(user._id),
			post: req.body.message || '',
			type: req.body.type === 'private' ? 'private' : 'public',
			createAt: new Date(),
			attachs,
			comments: [],
		};
		await articles.add(articleData);
		return res.redirect('/article/home');
	})
);

router.get(
	'/view',
	asyncHandler(async (req, res) => {
		const user = req.session.authUser;
		const found = await articles.aggregateData(req.query.articleId);
		if (!found) {
			return res.status(404).send('게시글을 찾을 수 없습니다');
		}
		if (found.type === 'private' && !isArticleOwner(found, user)) {
			return res.status(403).send('접근 권한이 없습니다');
		}
		return res.render('article/view', { user, found });
	})
);

router
	.route('/modify')
	.get(
		asyncHandler(async (req, res) => {
			const user = req.session.authUser;
			const found = await articles.aggregateData(req.query.articleId);
			if (!found) {
				return res.status(404).send('게시글을 찾을 수 없습니다');
			}
			if (!isArticleOwner(found, user)) {
				return res.status(403).send('수정 권한이 없습니다');
			}
			return res.render('article/modify', { user, found });
		})
	)
	.post(
		upload.array('attaches'),
		asyncHandler(async (req, res) => {
			const user = req.session.authUser;
			const existing = await articles.findById(req.body.id);
			if (!existing) {
				return res.status(404).send('게시글을 찾을 수 없습니다');
			}
			if (!isArticleOwner(existing, user)) {
				return res.status(403).send('수정 권한이 없습니다');
			}

			const uploaded = buildAttachUrls(user.id, req.files);
			let attachs = Array.isArray(existing.attachs) ? existing.attachs : [];
			if (uploaded.length > 0) {
				unlinkArticleFiles(existing.attachs, user.id);
				attachs = uploaded;
			}

			const updatedPayload = {
				message: req.body.message || '',
				type: req.body.type === 'private' ? 'private' : 'public',
				attachs,
			};
			await articles.modifyPost(req.body.id, updatedPayload);
			const found = await articles.aggregateData(req.body.id);
			return res.render('article/view', { user, found });
		})
	);

router.get(
	'/delete',
	asyncHandler(async (req, res) => {
		const user = req.session.authUser;
		const found = await articles.findById(req.query.articleId);
		if (!found) {
			return res.status(404).send('게시글을 찾을 수 없습니다');
		}
		if (!isArticleOwner(found, user)) {
			return res.status(403).send('삭제 권한이 없습니다');
		}

		unlinkArticleFiles(found.attachs, user.id);
		await articles.deletePost(req.query.articleId);
		return res.redirect('/article/home');
	})
);

module.exports = router;
