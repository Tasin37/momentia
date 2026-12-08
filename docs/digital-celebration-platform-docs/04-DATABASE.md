# Database Design

## Platform
MongoDB Atlas is the application database. Use the official MongoDB Node.js driver for application repositories and Better Auth's MongoDB adapter for identities and sessions. Keep all database access on the server.

Use string identifiers for application documents and store Better Auth user IDs as strings in ownership fields. Store dates as BSON dates in UTC. Validate structured content at application boundaries; MongoDB's flexible documents do not replace application validation.

## Authentication
Let Better Auth manage its `user`, `session`, `account` and `verification` collections and indexes. Do not handcraft its internal schema or run SQL schema generation/migrations.

## Application collections
- `user_profiles`: Better Auth `userId`, display name, preferred locale, created/updated dates.
- `occasion_categories`: slug, translation keys, active flag, sort order.
- `templates`: slug, category ID, title/description keys, status, free/premium metadata.
- `template_versions`: template ID, version number, definition document, schema/runtime version, preview asset, published date.
- `websites`: owner user ID, pinned template version ID, title, unique nullable slug, visibility, status, draft revision, active publication ID, created/updated dates, soft-delete date.
- `website_draft_snapshots`: website ID, revision, validated content document, created date.
- `website_publications`: website ID, publication number, title and content snapshots, template version ID, visibility and slug at publish, publisher ID, published/unpublished dates.
- `website_media`: website ID, owner ID, bucket/path, original filename, MIME, size, dimensions, processing status, created/updated dates.
- `website_views` (optional): website/publication IDs, viewed date, privacy-preserving coarse metadata.
- `guest_messages` (optional): website/publication IDs, display name, message, moderation status, dates.
- Later commerce: `plans`, `orders`, `order_items`, `entitlements`, `payment_webhook_events`.
- Later AI: `ai_generations` with user, feature, provider/model, minimal metadata.
- `admin_audit_logs`: admin ID, action, target type/ID, metadata, date.

Use references between collections for independently queried or versioned records. Embed only bounded values that are always read and updated with their parent. Keep immutable draft/publication snapshots separate from mutable website metadata.

## Indexes and constraints
Create and verify indexes for:
- Unique template slug and `(templateId, versionNumber)`.
- Unique website slug where the slug is present.
- Website owner plus descending update date for dashboard listing.
- Unique `(websiteId, revision)` and `(websiteId, publicationNumber)`, plus `(websiteId, publishedAt descending)` for publication history.
- Media lookup by website/date.

MongoDB does not provide relational foreign keys or SQL check constraints. Enforce referential integrity, positive revisions, valid visibility/status values, and nonnegative media sizes in server-side validation and repository operations. Add validators/indexes for important persisted invariants where appropriate.

Better Auth's MongoDB adapter creates its required indexes at runtime. Atlas database credentials must permit the required index creation. Review startup logs and verify indexes during environment setup.

Run `npm run seed:templates` after configuring `.env.local` to create the original birthday category, published templates and immutable version documents, along with the application indexes used by the marketplace, dashboard, draft creation, and publication history. The seed uses stable IDs and `$setOnInsert`, so it is safe to rerun without replacing published template data.

## Ownership and access
Better Auth user IDs do not automatically enforce ownership on application documents. Every protected operation must verify the server session, load the resource, and compare its trusted `ownerUserId` to the authenticated user ID. Never accept client-supplied owner IDs or expose the Atlas connection string to the browser.

## Publication transaction
Atlas replica sets support transactions. For publication, check ownership and expected revision, validate content, insert the immutable snapshot, update the active publication pointer/status, and commit using one MongoDB session/transaction. On failure, abort so the prior active publication remains intact. Retry transient transaction errors according to the MongoDB driver's guidance.

Editor autosave uses the same revision invariant: verify the authenticated owner and expected draft revision, validate against the pinned template version, insert a new immutable draft snapshot, and update the website revision in one transaction. A revision conflict must not overwrite the submitted local edits.
