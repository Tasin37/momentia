# Momentia

Momentia is a mobile-first platform for creating and sharing personalized birthday pages. The implementation follows the product and technical baseline in `docs/digital-celebration-platform-docs/`.

The current app includes the landing page, searchable birthday-design marketplace, email/password sign-up and sign-in, and a server-protected dashboard. Signed-in users can start private drafts from published template versions and edit them with a guided section editor, live preview, theme controls, and revision-aware autosave. Owners can publish immutable snapshots as public, unlisted, or private pages, then republish or unpublish them from the editor. Public and unlisted pages have shareable links and QR codes; recipient pages always render the active publication, never an unsaved draft.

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

5. Seed the original birthday designs and required application indexes:

   ```bash
   npm run seed:templates
   ```

   The seed uses stable IDs and insert-only updates, so rerunning it is safe and does not overwrite existing template content. It also creates the unique publication-number and publication-history indexes used by publishing.

Never commit `.env` or `.env.local`, or expose database credentials or `BETTER_AUTH_SECRET` to the browser. The auth and database modules are server-only. Application data access must verify ownership on the server. Draft creation and autosave take the owner ID only from the Better Auth session and save website revisions and immutable snapshots in Atlas transactions. Concurrent edits are reported as conflicts without discarding local changes.

## MongoDB Atlas setup

Create an Atlas database user and allowlist the development machine's IP in Network Access. Use an Atlas connection string with credentials stored only in local environment variables. Better Auth's MongoDB adapter creates its required collections and indexes at runtime; SQL schema generation and migrations are not used.

Atlas clusters are replica sets and support MongoDB transactions. The Better Auth adapter receives the shared client so it can use transactions. Keep multi-document application changes transactional and review the deployment/backups process before production changes.

Use Node.js 22.13 or later.

## Validation

```bash
npm run lint
npm test
npm run build
```
"# momentia" 
