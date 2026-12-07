const { getCollection, toObjectId } = require('./db');

const WRITER_LOOKUP_STAGES = [
	{
		$lookup: {
			from: 'accounts',
			localField: 'writerdata',
			foreignField: '_id',
			as: 'writerInfo',
		},
	},
	{ $unwind: '$writerInfo' },
];

async function articlesCollection() {
	return getCollection('articles');
}

async function add(article) {
	const col = await articlesCollection();
	return col.insertOne(article);
}

async function findAll() {
	const col = await articlesCollection();
	return col
		.aggregate([...WRITER_LOOKUP_STAGES, { $sort: { createAt: -1 } }])
		.toArray();
}

async function getByWriter(writerId) {
	const oid = toObjectId(writerId);
	if (!oid) {
		return [];
	}
	const col = await articlesCollection();
	return col
		.aggregate([
			{ $match: { writerdata: oid } },
			...WRITER_LOOKUP_STAGES,
			{ $sort: { createAt: -1 } },
		])
		.toArray();
}

async function findById(target) {
	const oid = toObjectId(target);
	if (!oid) {
		return null;
	}
	const col = await articlesCollection();
	return col.findOne({ _id: oid });
}

async function addComment(targetId, comment) {
	const oid = toObjectId(targetId);
	if (!oid) {
		return null;
	}
	const col = await articlesCollection();
	return col.updateOne(
		{ _id: oid },
		{ $push: { comments: comment } }
	);
}

async function aggregateData(target) {
	const oid = toObjectId(target);
	if (!oid) {
		return null;
	}
	const col = await articlesCollection();
	return col
		.aggregate([{ $match: { _id: oid } }, ...WRITER_LOOKUP_STAGES])
		.next();
}

async function deletePost(id) {
	const oid = toObjectId(id);
	if (!oid) {
		return null;
	}
	const col = await articlesCollection();
	return col.deleteOne({ _id: oid });
}

async function modifyPost(id, obj) {
	const oid = toObjectId(id);
	if (!oid) {
		return null;
	}
	const col = await articlesCollection();
	return col.updateOne(
		{ _id: oid },
		{
			$set: {
				post: obj.message,
				type: obj.type,
				attachs: obj.attachs,
			},
		}
	);
}

module.exports = {
	add,
	findAll,
	getByWriter,
	findById,
	addComment,
	aggregateData,
	deletePost,
	modifyPost,
};
