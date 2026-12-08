# Digital Celebration Platform
A standalone, mobile-first platform for creating personalized digital celebration pages. Users choose a template, customize structured sections, preview, publish a shareable URL, and send it to a recipient. Recipients need no account.

## Product decisions
- Initial focus: birthdays; later anniversaries, weddings, proposals, congratulations, and milestones.
- Target markets: Bangladesh and international.
- Editor: section-based, not a freeform canvas.
- MVP priority: complete birthday create-to-publish journey before payments, AI, or more categories.

## Proposed stack
Next.js App Router, React, JavaScript, Tailwind CSS, MongoDB Atlas, Supabase Storage, Better Auth, Vercel, Zod; optionally React Hook Form. Use a modular monolith.

## Read order
PRD → TRD → Architecture → Database → API → Editor/Template → UX/UI → Security → AI → QA → Roadmap → Coding Rules → Deployment → Monetization/I18N → References.

## Critical decisions
1. Better Auth is the sole application identity/session provider; do not also use Supabase Auth.
2. Keep MongoDB access server-side and verify resource ownership in every protected operation.
3. Keep database and storage credentials server-side; never expose them in the browser.
4. Separate mutable drafts from immutable published snapshots.
5. Pin each website to a versioned template.
6. Render only allowlisted section types; never execute user-provided HTML, JavaScript, or CSS.
7. Public routes render publication snapshots, never drafts.

This is an implementation baseline, not a substitute for a security, legal, or provider-specific review.
