# Technical Requirements

## Stack
Next.js App Router, React, JavaScript, Tailwind CSS, Supabase PostgreSQL/Storage, Better Auth, Vercel, Zod. React Hook Form optional; Motion for restrained animation; dnd-kit only for constrained section ordering.

## Architecture
Modular monolith with domain modules: auth, users, templates, websites, editor, media, publishing, public-pages, analytics, admin. Billing and AI are later modules.

## Layers
UI → route handlers/server actions → application services → domain validation → repositories → PostgreSQL/Storage. Authorization must not live only in UI components.

## Database access
Choose either parameterized SQL repositories or Drizzle ORM as the primary pattern. Avoid mixing query systems unnecessarily. Use transactions for publication and other multi-record critical operations. Supabase MCP is a development aid, not a runtime database connection.

## Authentication
Better Auth is the only app identity/session provider. Generate its schema using its supported adapter workflow; do not invent internal tables. Store Better Auth user IDs in application ownership columns. Better Auth does not automatically populate Supabase `auth.uid()`. Keep privileged access server-side for MVP.

## Content
Drafts are mutable and revisioned; publications are immutable snapshots. Content is JSON validated against the pinned template schema. Templates are versioned. Unknown section types must not execute.

## Autosave
Debounced saves include `expectedRevision`. Server compares revision and increments on success. On conflict return 409 and preserve local edits; never silently overwrite.

## Media
Private by default. Use short-lived, scoped upload permissions; server-generated paths; validate size, extension, MIME and file signature. Disallow SVG in MVP unless safely sanitized. Enforce quotas and clean orphaned uploads.

## Performance and caching
Cache only public published content. Never publicly cache private pages, drafts, or authenticated editor responses. Optimize images and avoid loading editor libraries on recipient pages.

## Errors
Use consistent JSON errors with code, safe message, details, and request ID. Never expose stack traces, SQL details, secrets, or private content.
