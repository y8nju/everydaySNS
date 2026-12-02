const express = require('express');
const accounts = require('../collections/accounts');
const { asyncHandler } = require('../middleware/auth');

const router = express.Router();

router
	.route('/signin')
	.get((req, res) => {
		res.render('account/signin', { msg: '' });
	})
	.post(
		asyncHandler(async (req, res) => {
			const id = (req.body.id || '').trim();
			const password = req.body.password || '';
			const account = await accounts.findById(id);

			if (!account) {
				return res.render('account/signin', { msg: '⩗ 아이디가 존재하지 않습니다' });
			}
			if (account.password !== password) {
				return res.render('account/signin', { msg: '⩗ 계정과 비밀번호를 확인하세요' });
			}

			req.session.authUser = account;
			return res.redirect('/article/home');
		})
	);

router
	.route('/signup')
	.get((req, res) => {
		res.render('account/signup', { msg: '' });
	})
	.post(
		asyncHandler(async (req, res) => {
			const id = (req.body.id || '').trim();
			const birthParts = String(req.body.birth || '').split('-');
			const accountData = {
				id,
				password: req.body.password || '',
				name: (req.body.name || '').trim(),
				email: (req.body.email || '').trim(),
				contact: (req.body.contact || '').trim(),
				birth: {
					year: birthParts[0] || '',
					month: birthParts[1] || '',
					date: birthParts[2] || '',
				},
			};

			if (!id || !accountData.password) {
				return res.status(400).render('account/signup', { msg: '⩗ 아이디와 비밀번호를 입력하세요' });
			}

			const existing = await accounts.findById(id);
			if (existing) {
				return res.status(409).render('account/signup', { msg: '⩗ 이미 사용 중인 아이디입니다' });
			}

			await accounts.insertOne(accountData);
			return res.render('account/signComplete', { accountData });
		})
	);

module.exports = router;
