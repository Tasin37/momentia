# Environment and Deployment

## Environments
Use separate local, preview/staging and production configurations. Prefer separate MongoDB Atlas clusters or databases and credentials for staging and production.

## Illustrative environment variables
Server-only: `MONGODB_URI`, `MONGODB_DATABASE`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, Supabase Storage credentials (if used), AI keys (later), payment secrets (later), webhook signing secrets (later).
Public only when required: `NEXT_PUBLIC_APP_URL`.
Never prefix database, storage, payment, AI, or auth secrets with `NEXT_PUBLIC_`.

## Local setup
Install dependencies; configure non-production environment; configure Atlas network access and a least-privilege database user; run the app; verify Better Auth creates its collections/indexes; configure storage buckets/policies if used; seed categories/templates; test auth, upload, autosave and publication.

## Database changes
MongoDB collections are created as needed. Review application index definitions and data migrations before deployment. Test changes against staging and back up production before risky data changes.

## Vercel
Configure Preview and Production variables separately. Verify Better Auth trusted origins/callback URLs, domain/TLS, cache invalidation and data isolation. Run smoke tests after deployment.

## Operations
Error monitoring, structured logs, backups/restore procedure, storage cleanup, quotas, rate limits, incident response and rollback.

## Smoke test
Sign up → create page → edit and refresh → verify autosave → upload image → publish → open incognito → confirm draft edits stay unpublished → unpublish → verify public access revoked → test private visibility.
