# API Specification

All endpoints are illustrative Next.js route handlers. Validate every request server-side and use a consistent error envelope: `{ error: { code, message, details }, requestId }`.

## Templates
- `GET /api/templates?category=birthday&locale=en&cursor=...`
- `GET /api/templates/:slug`
- Admin-only create/update/version/publish/archive endpoints.

## Websites
- `POST /api/websites` body `{ templateVersionId, title }`
- `GET /api/websites` (current user's pages only)
- `GET /api/websites/:id` (owner/admin only)
- `PATCH /api/websites/:id` (owner only)
- `POST /api/websites/:id/duplicate`
- `DELETE /api/websites/:id` (owner only; soft delete/retention)

## Draft autosave
`PUT /api/websites/:id/draft`
```json
{ "expectedRevision": 12, "content": { "sections": [] } }
```
Success returns new revision and saved timestamp. Verify session and ownership; validate against pinned template schema. On stale revision return `409 REVISION_CONFLICT` without overwriting server state.

## Media
- `POST /api/websites/:id/media/upload-intent`
- `POST /api/websites/:id/media/complete`
- `DELETE /api/websites/:id/media/:mediaId`
Server checks ownership, quota, file constraints and stored object. Upload permissions are short-lived and object-scoped.

## Publishing
- `POST /api/websites/:id/publish` — validate, check slug, create immutable snapshot transactionally.
- `POST /api/websites/:id/unpublish` — revoke public resolution and invalidate cache.
- `GET /p/:slug` — render the active publication only. Private pages require server-side authorization; unlisted pages are link-accessible and not indexed.

## Optional/later
- `POST /api/websites/:id/guest-messages` (rate-limited/moderated)
- `GET /api/websites/:id/analytics` (owner only)
- AI: `/api/ai/birthday-message`, `/api/ai/rewrite`, `/api/ai/section-suggestion`
- Commerce: `/api/orders`, `/api/webhooks/payment-provider`

## Error codes
`VALIDATION_ERROR`, `UNAUTHENTICATED`, `FORBIDDEN`, `NOT_FOUND`, `REVISION_CONFLICT`, `SLUG_UNAVAILABLE`, `QUOTA_EXCEEDED`, `RATE_LIMITED`, `INTERNAL_ERROR`.

Every protected operation: verify session → resolve resource → verify ownership/role → validate → transact → return minimal response. Test IDOR/BOLA for every resource.
