const fs = require('fs');
const path = require('path');
const multer = require('multer');

const STATIC_DIR = path.resolve(__dirname, '..', 'static');
const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

function sanitizeSegment(segment) {
	return path.basename(String(segment || '')).replace(/[^a-zA-Z0-9._-]/g, '_');
}

function createDiskUpload(subDir, getFilename) {
	return multer({
		limits: { fileSize: MAX_FILE_SIZE },
		storage: multer.diskStorage({
			destination: (req, file, cb) => {
				try {
					const userSegment = sanitizeSegment(req.session.authUser.id);
					const uploadPath = path.join(STATIC_DIR, 'images', subDir, userSegment);
					fs.mkdirSync(uploadPath, { recursive: true });
					cb(null, uploadPath);
				} catch (err) {
					cb(err);
				}
			},
			filename: (req, file, cb) => {
				try {
					cb(null, getFilename(req, file));
				} catch (err) {
					cb(err);
				}
			},
		}),
	});
}

function safeUnlinkStatic(relativeUrl, allowedSubDir) {
	if (!relativeUrl || typeof relativeUrl !== 'string') {
		return false;
	}
	const normalizedRel = relativeUrl.replace(/^\/+/, '');
	const targetPath = path.resolve(STATIC_DIR, normalizedRel);
	const allowedBase = path.resolve(STATIC_DIR, 'images', allowedSubDir) + path.sep;

	if (!targetPath.startsWith(allowedBase)) {
		return false;
	}
	if (!fs.existsSync(targetPath)) {
		return false;
	}
	fs.unlinkSync(targetPath);
	return true;
}

module.exports = {
	createDiskUpload,
	safeUnlinkStatic,
	sanitizeSegment,
};
