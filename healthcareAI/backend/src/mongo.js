import { MongoClient } from "mongodb";

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017";
const MONGODB_DB_NAME = process.env.MONGODB_DB_NAME || "medicheck";

let client;
let db;
let mongoAvailable = false;

export async function connectMongo() {
    if (db) {
        return db;
    }

    try {
        client = new MongoClient(MONGODB_URI);
        await client.connect();
        db = client.db(MONGODB_DB_NAME);

        await db.collection("drug_cache").createIndex({ name: 1 }, { unique: true });
        await db.collection("drug_cache").createIndex({ cachedAt: 1 });
        mongoAvailable = true;
    } catch (error) {
        mongoAvailable = false;
        db = null;
        console.warn(`MongoDB unavailable, continuing without cache: ${error.message}`);
    }

    return db;
}

export function getMongoDb() {
    return db;
}

export function isMongoAvailable() {
    return mongoAvailable;
}

export async function closeMongo() {
    if (client) {
        await client.close();
    }
}
