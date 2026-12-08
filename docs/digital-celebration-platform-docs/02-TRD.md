# Technical Requirements

## Stack
Next.js App Router, React, JavaScript, Tailwind CSS, MongoDB Atlas, Supabase Storage, Better Auth, Vercel, Zod. React Hook Form optional; Motion for restrained animation; dnd-kit only for constrained section ordering.

## Architecture
Modular monolith with domain modules: auth, users, templates, websites, editor, media, publishing, public-pages, analytics, admin. Billing and AI are later modules.

## Layers
UI → route handlers/server actions → application services → domain validation → repositories → MongoDB Atlas/Storage. Authorization must not live only in UI components.

## Database access
Use the official MongoDB Node.js driver as the primary application data-access pattern; do not add a second ORM. Use MongoDB transactions for critical multi-document operations on Atlas replica sets. Supabase Storage is an object-storage integration, not the application database.

## Authentication
Better Auth is the only app identity/session provider. Use its MongoDB adapter and let it manage its auth collections and indexes; do not handcraft its internal schema. Store Better Auth user IDs in application ownership fields and verify ownership server-side.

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
