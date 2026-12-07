require('dotenv').config();
const dns = require('dns');
const { MongoClient, ObjectId } = require('mongodb');

const DB_NAME = process.env.MONGODB_DB || 'everydaySns';

function ensureDnsServers() {
	if (process.env.DNS_SERVERS) {
		const custom = process.env.DNS_SERVERS.split(',')
			.map((s) => s.trim())
			.filter(Boolean);
		if (custom.length > 0) {
			dns.setServers(custom);
		}
		return;
	}
	const servers = dns.getServers();
	const onlyLoopback =
		servers.length === 0 || servers.every((s) => s === '127.0.0.1' || s === '::1');
	if (onlyLoopback) {
		dns.setServers(['8.8.8.8', '1.1.1.1']);
	}
}

let client = null;
let connectPromise = null;

async function getClient() {
	if (!connectPromise) {
		ensureDnsServers();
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
