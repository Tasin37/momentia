# UX/UI Specification

## Principles
Mobile-first, warm, celebratory, understandable, accessible. Use sensible defaults, visible preview, concise guidance, clear save state, and transparent premium/visibility labels.

## Screens
Landing, category browse, template marketplace, template detail, auth, dashboard, editor, publish dialog, recipient page, admin template manager.

## Marketplace
Search and category filters; style/free-premium filters; preview cards with title, description and supported features. Detail view offers full preview and clear select action.

## Dashboard
Cards show title, occasion, thumbnail, status and last update. Actions: edit, preview, share if published, duplicate, unpublish, delete. Empty state directs users to templates.

## Editor
Persistent save status, selected section context, character counters, media picker, clear errors. Confirm destructive removals. On revision conflict explain the issue and preserve local changes.

## Publish dialog
Explain:
- Public: intentionally accessible and potentially discoverable.
- Unlisted: anyone with the URL can access; not a security boundary.
- Private: server-side authorization required.
Only show success URL after server confirms publication.

## Recipient page
Fast, responsive, readable. No login for public/unlisted. No forced music, intrusive ads or popups. Keyboard accessible; reduced motion respected.

## Accessibility
Semantic landmarks/headings, keyboard controls, visible focus, contrast, descriptive alt text, text alternatives, reduced motion. Do not convey status by color alone.

## Localization
English and Bangla UI strings. Separate interface translations from user content. Locale-aware date/time/number formatting. Test Bangla typography, line wrapping and mixed scripts.
