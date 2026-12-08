# Database Design

## Conventions
PostgreSQL, UUID app IDs, UTC timestamps, foreign keys, indexes, JSONB only for validated structured content, integer minor units for money, ISO currency codes.

## Authentication
Let Better Auth generate/manage its adapter schema. Do not handcraft its internal tables.

## Tables
- `user_profiles`: `user_id` (Better Auth ID, PK), display name, preferred locale, timestamps.
- `occasion_categories`: slug, translation keys, active flag, sort order.
- `templates`: slug, category FK, title/description keys, status, free/premium metadata.
- `template_versions`: template FK, version number, definition JSONB, schema/runtime version, preview asset, published timestamp; unique template+version.
- `websites`: owner user ID, pinned template version FK, title, unique nullable slug, visibility, status, draft revision, active publication FK, timestamps, soft-delete timestamp.
- `website_draft_snapshots`: website FK, revision, content JSONB, created timestamp; unique website+revision.
- `website_publications`: website FK, publication number, template version FK, immutable content snapshot, visibility at publish, publisher ID, published/unpublished timestamps; unique website+publication number.
- `website_media`: website FK, owner ID, bucket/path, original filename, MIME, size, dimensions, processing status, timestamps; unique storage path.
- `website_views` (optional): website/publication IDs, viewed timestamp, privacy-preserving coarse metadata.
- `guest_messages` (optional): website/publication IDs, display name, message, moderation status, timestamps.
- Later commerce: `plans`, `orders`, `order_items`, `entitlements`, `payment_webhook_events`.
- Later AI: `ai_generations` with user, feature, provider/model, minimal metadata.
- `admin_audit_logs`: admin ID, action, target type/ID, metadata, timestamp.

## Relationships
Category → templates → versions. User → websites. Website → draft snapshots, publications, media. Website active publication points to one publication.

## Indexes and constraints
Unique slugs; unique template/version; unique website/revision and website/publication number. Index websites by `(owner_user_id, updated_at DESC)`, status/visibility, publication history, and media by website/time. Check positive revisions and nonnegative sizes. Choose delete behavior deliberately.

## RLS warning
Better Auth does not automatically populate Supabase `auth.uid()`. Do not assume RLS can identify the app user. For MVP use server-side repositories and explicit ownership checks. Design and test identity bridging before enabling browser-side data access.

## Publication transaction
Lock/revision-check website → validate → insert snapshot → update active publication/status → commit. Roll back all on failure.
