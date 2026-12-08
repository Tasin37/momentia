# AI Coding Agent Rules

1. Read PRD, TRD, architecture, database, API, editor, security and QA docs before coding.
2. Do not change stack without explicit approval. Keep Next.js App Router, React, JavaScript, Tailwind, MongoDB Atlas, Better Auth and Vercel; use Supabase Storage only for object storage if configured.
3. Better Auth is the sole auth provider. Do not add Supabase Auth in parallel.
4. Verify sessions and resource ownership on every protected server operation. Never trust client owner IDs, roles, prices or entitlements.
5. Store Better Auth IDs in application ownership fields and enforce ownership on the server.
6. Keep mutable drafts separate from immutable publication snapshots.
7. Pin websites to immutable template versions.
8. Use transactions for critical multi-record operations and revision checks for autosave.
9. Render only allowlisted section types. Never execute user-provided HTML, JS or CSS.
10. Public renderer reads published snapshots only; keep editor and public rendering boundaries clear.
11. Keep service-role, AI and payment secrets server-side.
12. Validate all external input and upload metadata; generate storage paths server-side.
13. AI output is untrusted. AI cannot publish, delete, change visibility, purchase or change security settings.
14. Add tests for business rules and security boundaries; handle loading, empty, error and conflict states.
15. Report files changed, migrations, tests, build/lint results, assumptions and manual setup.
16. Ask before changing stack, auth, ownership, privacy semantics, payment behavior or destructive production data.
