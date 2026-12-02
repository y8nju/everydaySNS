function requireAuth(req, res, next) {
	if (!req.session || !req.session.authUser) {
		return res.redirect('/account/signin');
	}
	return next();
}

function requireAuthApi(req, res, next) {
	if (!req.session || !req.session.authUser) {
		return res.status(401).json({ success: false, message: '로그인이 필요합니다' });
	}
	return next();
}

function asyncHandler(fn) {
	return (req, res, next) => {
		Promise.resolve(fn(req, res, next)).catch(next);
	};
}

module.exports = {
	requireAuth,
	requireAuthApi,
	asyncHandler,
};
