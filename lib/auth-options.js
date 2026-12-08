import { getServerEnv } from "./env.js";

export function getAuthOptions() {
  const secret = getServerEnv("BETTER_AUTH_SECRET");

  if (secret.length < 32) {
    throw new Error("BETTER_AUTH_SECRET must be at least 32 characters long.");
  }

  const baseURL = getServerEnv("BETTER_AUTH_URL");

  return {
    appName: "Momentia",
    baseURL,
    secret,
    trustedOrigins: [baseURL],
    emailAndPassword: {
      enabled: true,
    },
  };
}
