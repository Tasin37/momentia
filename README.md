# Momentia

Momentia is a mobile-first platform for creating and sharing personalized birthday pages. The implementation follows the product and technical baseline in `docs/digital-celebration-platform-docs/`.

## Local setup

1. Install the project dependencies:

   ```bash
   npm install
   ```

2. Copy `.env.example` to `.env`. Set `DATABASE_URL` to a Supabase PostgreSQL connection string and `BETTER_AUTH_URL` to the app origin.
3. Generate a secret locally, then set it as `BETTER_AUTH_SECRET` in `.env`:

   ```bash
   node -e "console.log(require('node:crypto').randomBytes(32).toString('base64url'))"
   ```

4. Generate Better Auth's Drizzle schema and create a migration:

   ```bash
   npm run auth:schema
   npm run db:generate
   ```

5. Review the generated migration, then apply it to a development or staging database:

   ```bash
   npm run db:migrate
   ```

6. Start the app:

   ```bash
   npm run dev
   ```

Never commit `.env` or expose database credentials or `BETTER_AUTH_SECRET` to the browser. The auth and database modules are server-only. Better Auth's identity is not assumed to populate Supabase `auth.uid()`; application data access must verify ownership on the server.

## Database scripts

- `npm run auth:schema` regenerates Better Auth's internal schema through its supported CLI.
- `npm run db:generate` creates a Drizzle migration from the schema in `db/schema/`.
- `npm run db:migrate` applies pending migrations using `DATABASE_URL`.

Do not run migrations against production without reviewing them and following the staging/backup process in the deployment specification.

Use Node.js 22.13 or later. Keep the `auth` CLI version aligned with `better-auth`.

## Validation

```bash
npm run lint
npm run build
```
"# momentia" 
