# Security and Privacy

## Threats
IDOR/BOLA, session theft, XSS, malicious uploads, draft leakage, private page exposure, guest spam, prompt injection, forged payment webhooks, admin privilege escalation.

## Authentication/authorization
Verify Better Auth session on every protected server request. Check ownership/permission for each resource. Never trust client owner IDs, roles, admin flags, prices or entitlements. Rate-limit authentication and sensitive endpoints.

## Better Auth + MongoDB Atlas
Better Auth is the sole app identity provider and uses its MongoDB adapter. Store Better Auth user IDs in application ownership fields and check them on every protected server operation. Keep the Atlas connection string server-side; never expose it to the browser. Supabase Storage credentials, if used, also remain server-side.

## Content
Treat user text as plain text. Never execute user HTML/JS/CSS. Strictly sanitize any future rich text. Validate section type/config against pinned template schema.

## Uploads
Enforce count/size quotas; allowlist formats; verify file signatures; generate object paths server-side; keep originals private; disallow SVG unless sanitized; process/scan as appropriate; clean abandoned objects.

## Visibility/cache
Public is intentionally accessible. Unlisted is link-accessible, not private. Private requires server-side access checks. Never shared-cache private pages, drafts or authenticated data. Public renderer reads publication snapshots only. Unpublish revokes resolution and invalidates cache.

## AI later
Treat prompts/output as untrusted. Validate generated content. AI can suggest/rewrite only; never autonomously publish, delete, change visibility, purchase, or modify security settings. Require user confirmation.

## Payments later
Verify webhook signatures, enforce idempotency, reconcile provider events and amounts server-side. Redirect success is not proof of payment. Grant entitlements only after verified confirmation.

## Privacy lifecycle
Publish privacy notice/terms; minimize collection; define retention; provide export/deletion; review jurisdiction-specific obligations. Avoid unnecessary visitor/recipient tracking.

## Operations
Secrets in server environment/secret manager. Separate staging/production. Audit admin actions. Monitor abuse. Maintain backups, dependency updates and incident response.
