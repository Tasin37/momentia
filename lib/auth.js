import "server-only";
import { drizzleAdapter } from "@better-auth/drizzle-adapter";
import { betterAuth } from "better-auth";
import { db } from "./db.js";
import { getAuthOptions } from "./auth-options.js";
import * as schema from "../db/schema/index.js";

export const auth = betterAuth({
  ...getAuthOptions(),
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
    },
  }),
});
