# Environment and Deployment

## Environments
Use separate local, preview/staging and production configurations. Prefer separate Supabase projects for staging and production.

## Illustrative environment variables
Server-only: `DATABASE_URL` (if used), `SUPABASE_URL`, `SUPABASE_SERVICE_ROLE_KEY`, `BETTER_AUTH_SECRET`, `BETTER_AUTH_URL`, AI keys (later), payment secrets (later), webhook signing secrets (later).
Public only when required: `NEXT_PUBLIC_APP_URL`, and Supabase URL/anon key only if browser-side access is deliberately used with correct policies.
Never prefix service-role credentials or auth secrets with `NEXT_PUBLIC_`.

## Local setup
Install dependencies; configure non-production environment; generate Better Auth schema using its supported workflow; apply app migrations; configure storage buckets/policies; seed categories/templates; run app; test auth, upload, autosave and publication.

## Migrations
Commit migrations. Review generated SQL. Apply to staging first. Back up production before risky changes. Avoid manual production-only schema edits.

## Vercel
Configure Preview and Production variables separately. Verify Better Auth trusted origins/callback URLs, domain/TLS, cache invalidation and data isolation. Run smoke tests after deployment.

## Operations
Error monitoring, structured logs, backups/restore procedure, storage cleanup, quotas, rate limits, incident response and rollback.

## Smoke test
Sign up → create page → edit and refresh → verify autosave → upload image → publish → open incognito → confirm draft edits stay unpublished → unpublish → verify public access revoked → test private visibility.
