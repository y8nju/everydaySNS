require('dotenv').config();
const { MongoClient, ObjectId } = require('mongodb');

const DB_NAME = process.env.MONGODB_DB || 'everydaySns';

let client = null;

function getClient() {
	if (!client) {
		const uri = process.env.MONGODB_URI;
		if (!uri) {
			throw new Error('MONGODB_URI environment variable is not set');
		}
		client = new MongoClient(uri);
	}
	return client;
}

function getCollection(name) {
	return getClient().db(DB_NAME).collection(name);
}

function toObjectId(id) {
	if (!ObjectId.isValid(id)) {
		return null;
	}
	return new ObjectId(id);
}

async function closeDb() {
	if (client) {
		await client.close();
		client = null;
	}
}

module.exports = {
	getClient,
	getCollection,
	toObjectId,
	closeDb,
};
