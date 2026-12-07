const { getCollection } = require('./db');

async function accountsCollection() {
	return getCollection('accounts');
}

async function insertOne(doc) {
	const col = await accountsCollection();
	return col.insertOne(doc);
}

async function findById(target) {
	const col = await accountsCollection();
	return col.findOne({ id: target });
}

async function updateUserImg(userId, url) {
	const col = await accountsCollection();
	return col.updateOne(
		{ id: userId },
		{ $set: { image: url } }
	);
}

module.exports = {
	insertOne,
	findById,
	updateUserImg,
};
