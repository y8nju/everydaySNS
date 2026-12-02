const express = require('express');
const path = require('path');

const account = require('../collections/accounts');
const articles = require('../collections/articles');
const { requireAuth, asyncHandler } = require('../middleware/auth');
const { createDiskUpload, safeUnlinkStatic, sanitizeSegment } = require('../middleware/upload');

const router = express.Router();

router.use(requireAuth);

const profileUpload = createDiskUpload('user', (req) => {
	const userSegment = sanitizeSegment(req.session.authUser.id);
	return `${userSegment}${Date.now()}`;
});

router
	.route('/')
	.get((req, res) => res.redirect('/user/myinfo'))
	.post((req, res) => res.redirect('/user/myinfo'));

router
	.route('/myinfo')
	.get(
		asyncHandler(async (req, res) => {
			const user = req.session.authUser;
			const postList = await articles.getByWriter(user._id);
			return res.render('user/myinfo', { user, postList });
		})
	)
	.post(
		profileUpload.single('profile'),
		asyncHandler(async (req, res) => {
			const user = req.session.authUser;
			if (!req.file) {
				const postList = await articles.getByWriter(user._id);
				return res.render('user/myinfo', { user, postList });
			}

			if (user.image) {
				const allowedSubDir = path.join('user', sanitizeSegment(user.id));
				safeUnlinkStatic(user.image, allowedSubDir);
			}

			const userSegment = sanitizeSegment(user.id);
			const url = `/images/user/${userSegment}/${req.file.filename}`;
			await account.updateUserImg(user.id, url);

			const refreshedUser = (await account.findById(user.id)) || { ...user, image: url };
			req.session.authUser = refreshedUser;
			const postList = await articles.getByWriter(refreshedUser._id);
			return res.render('user/myinfo', { user: refreshedUser, postList });
		})
	);

router.get('/exit', (req, res) => {
	req.session.destroy(() => {
		res.redirect('/');
	});
});

module.exports = router;
