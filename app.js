require('dotenv').config();

const express = require('express');
const path = require('path');
const session = require('express-session');
const morgan = require('morgan');

const account = require('./router/account');
const user = require('./router/user');
const article = require('./router/article');
const apiRoute = require('./router/apiRoute');
const { closeDb } = require('./collections/db');

const app = express();
const PORT = process.env.PORT || 8000;
const SESSION_SECRET = process.env.SESSION_SECRET;
if (!SESSION_SECRET) {
	throw new Error('SESSION_SECRET environment variable is not set');
}

app.set('view engine', 'ejs');
app.set('views', path.join(__dirname, 'view'));

app.use(morgan('short'));
app.use(express.urlencoded({ extended: true }));
app.use(express.json());
app.use(express.static(path.join(__dirname, 'static')));
app.use(
	session({
		secret: SESSION_SECRET,
		resave: false,
		saveUninitialized: false,
		cookie: {
			httpOnly: true,
			sameSite: 'lax',
		},
	})
);

app.get('/', (req, res) => res.redirect('/account/signin'));

app.use('/account', account);
app.use('/api', apiRoute);
app.use('/user', user);
app.use('/article', article);

app.use((err, req, res, next) => {
	console.error(err);
	if (res.headersSent) {
		return next(err);
	}
	const status = err.status || 500;
	if (req.originalUrl.startsWith('/api')) {
		return res.status(status).json({ success: false, message: err.message || '서버 오류가 발생했습니다' });
	}
	return res.status(status).send(err.message || '서버 오류가 발생했습니다');
});

if (require.main === module) {
	const server = app.listen(PORT, () => {
		console.log(`Server listening on http://localhost:${PORT}`);
	});

	const shutdown = async () => {
		server.close(async () => {
			await closeDb();
			process.exit(0);
		});
	};
	process.on('SIGINT', shutdown);
	process.on('SIGTERM', shutdown);
}

module.exports = app;
