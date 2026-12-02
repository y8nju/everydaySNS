const { getCollection } = require('./db');

function accountsCollection() {
	return getCollection('accounts');
}

async function insertOne(doc) {
	return accountsCollection().insertOne(doc);
}

async function findById(target) {
	return accountsCollection().findOne({ id: target });
}

async function updateUserImg(userId, url) {
	return accountsCollection().updateOne(
		{ id: userId },
		{ $set: { image: url } }
	);
}

module.exports = {
	insertOne,
	findById,
	updateUserImg,
};
