require('dotenv').config();
const { MongoClient, ObjectId } = require('mongodb');

const DB_NAME = process.env.MONGODB_DB || 'everydaySns';

let client = null;
let connectPromise = null;

async function getClient() {
	if (!connectPromise) {
		const uri = process.env.MONGODB_URI;
		if (!uri) {
			throw new Error('MONGODB_URI environment variable is not set');
		}
		const nextClient = new MongoClient(uri);
		connectPromise = nextClient
			.connect()
			.then(() => {
				client = nextClient;
				return client;
			})
			.catch(async (err) => {
				connectPromise = null;
				client = null;
				await nextClient.close().catch(() => {});
				throw err;
			});
	}
	return connectPromise;
}

async function getCollection(name) {
	const connectedClient = await getClient();
	return connectedClient.db(DB_NAME).collection(name);
}

function toObjectId(id) {
	if (!ObjectId.isValid(id)) {
		return null;
	}
	return new ObjectId(id);
}

async function closeDb() {
	const current = client;
	client = null;
	connectPromise = null;
	if (current) {
		await current.close();
	}
}

module.exports = {
	getClient,
	getCollection,
	toObjectId,
	closeDb,
};
