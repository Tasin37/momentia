import { betterAuth } from "better-auth";
import { getAuthOptions } from "./auth-options.js";

export const auth = betterAuth(getAuthOptions());
