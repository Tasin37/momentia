import "server-only";
import { MongoClient } from "mongodb";
import { getServerEnv } from "./env.js";

const globalForMongo = globalThis;
const client =
  globalForMongo.momentiaMongoClient ??
  new MongoClient(getServerEnv("MONGODB_URI"));

if (process.env.NODE_ENV !== "production") {
  globalForMongo.momentiaMongoClient = client;
}

export const mongoClient = client;
export const db = client.db(getServerEnv("MONGODB_DATABASE"));
