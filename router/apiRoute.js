const express = require('express');
const uuid = require('uuid');
const accounts = require('../collections/accounts');
const articles = require('../collections/articles');
const { requireAuthApi, asyncHandler } = require('../middleware/auth');

const router = express.Router();

router.get(
	'/idCheck',
	asyncHandler(async (req, res) => {
		const id = String(req.query.id || '').trim();
		if (!id) {
			return res.status(400).json({ success: false });
		}
		const found = await accounts.findById(id);
		return res.json({ success: !found });
	})
);

router.post(
	'/comment',
	requireAuthApi,
	asyncHandler(async (req, res) => {
		const targetId = String(req.body.targetId || '').trim();
		const message = String(req.body.message || '').trim();
		if (!targetId || !message) {
			return res.status(400).json({ success: false, message: '댓글 내용을 입력하세요' });
		}

		const targetArticle = await articles.findById(targetId);
		if (!targetArticle) {
			return res.status(404).json({ success: false, message: '게시글을 찾을 수 없습니다' });
		}

		const { authUser } = req.session;
		const comment = {
			_id: uuid.v4().split('-')[0],
			commenterId: authUser.id,
			commneterName: authUser.name,
			commneterImage: authUser.image || '/images/user/userProfile.png',
			commnetMessage: message,
			createdAt: new Date(),
		};

		await articles.addComment(targetId, comment);
		const updated = await articles.findById(targetId);
		return res.json({
			success: true,
			comment: updated ? updated.comments : [],
		});
	})
);

module.exports = router;
