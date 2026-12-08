# Momentia

Momentia is a mobile-first platform for creating and sharing personalized birthday pages. The implementation follows the product and technical baseline in `docs/digital-celebration-platform-docs/`.

The current app includes the landing page, email/password sign-up and sign-in, and a server-protected dashboard that lists only the signed-in user's saved website documents. Page creation and editing are the next build steps.

## Local setup

1. Install the project dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env.local` (or `.env`). Set `MONGODB_URI` to the MongoDB Atlas connection string, `MONGODB_DATABASE` to the database name, and `BETTER_AUTH_URL` to the app origin.
3. Generate a secret locally, then set it as `BETTER_AUTH_SECRET` in the same environment file:

   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
   ```

4. Start the app:

   ```bash
   npm run dev
   ```

Never commit `.env` or `.env.local`, or expose database credentials or `BETTER_AUTH_SECRET` to the browser. The auth and database modules are server-only. Application data access must verify ownership on the server.

## MongoDB Atlas setup

Create an Atlas database user and allowlist the development machine's IP in Network Access. Use an Atlas connection string with credentials stored only in local environment variables. Better Auth's MongoDB adapter creates its required collections and indexes at runtime; SQL schema generation and migrations are not used.

Atlas clusters are replica sets and support MongoDB transactions. The Better Auth adapter receives the shared client so it can use transactions. Keep multi-document application changes transactional and review the deployment/backups process before production changes.

Use Node.js 22.13 or later.

## Validation

```bash
npm run lint
npm run build
```
"# momentia" 
