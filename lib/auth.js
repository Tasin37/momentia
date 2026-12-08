import "server-only";
import { mongodbAdapter } from "@better-auth/mongo-adapter";
import { betterAuth } from "better-auth";
import { db, mongoClient } from "./db.js";
import { getAuthOptions } from "./auth-options.js";

export const auth = betterAuth({
  ...getAuthOptions(),
  database: mongodbAdapter(db, {
    client: mongoClient,
  }),
});
