# System Architecture

```text
Browser
  -> Next.js App Router (public pages, dashboard/editor, admin, APIs)
  -> Application services (session, authorization, validation, use cases)
  -> Repositories and storage adapters
  -> Better Auth and application collections in MongoDB Atlas + Supabase Storage
```

## Trust boundaries
Browser input is untrusted. Verify sessions on server. Resolve ownership and roles from trusted server data. Treat uploads and AI output as untrusted. Public routes read publication snapshots only.

## Domain responsibilities
- Templates: metadata, immutable versions, schemas, previews.
- Websites: owner, draft, revision, selected template version, visibility/status.
- Media: upload authorization, metadata, processing, deletion.
- Publishing: validate draft, create immutable snapshot, update active publication atomically.
- Public pages: resolve slug and visibility, render allowlisted sections.
- Admin: privileged template operations and audit records.

## Publish flow
1. Verify session and ownership.
2. Load draft and pinned template version.
3. Validate complete content.
4. Check revision/lock and slug availability.
5. Insert publication snapshot.
6. Update active publication pointer, slug, visibility and status in one transaction.
7. Invalidate public cache.
If transaction fails, previous publication remains active.

## Template versioning
New template edits create a new version. Existing websites remain pinned until explicitly migrated. Keep runtime compatibility for previously published versions.

## Caching
Only public published pages may use shared caching. Private pages and editor data must not enter public caches. Invalidate on publish/unpublish.

## Future integrations
Place payment, email, analytics and AI behind provider-neutral adapters.
