import { MongoClient } from "mongodb";

const globalForMongo = globalThis as typeof globalThis & {
  __tumiMongoClient?: MongoClient;
};

/** One shared client, reused across hot reloads in dev. */
export function getMongoClient() {
  if (!globalForMongo.__tumiMongoClient) {
    globalForMongo.__tumiMongoClient = new MongoClient(
      process.env.MONGODB_URL as string,
    );
  }
  return globalForMongo.__tumiMongoClient;
}

export function getDb() {
  return getMongoClient().db("TumiAmiAmra");
}
