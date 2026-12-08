# Product Requirements Document

## Vision
Make it easy for anyone to create a beautiful, personal, shareable digital celebration experience in minutes.

## Problem
A plain message or static image often feels generic, while designing a webpage requires technical and creative skills. The platform provides polished templates and a guided editor.

## Users
Friends and family making birthday pages; partners creating anniversary/proposal pages; people celebrating weddings, graduations, and milestones. Small businesses may be considered later.

## MVP outcomes
- Browse and preview birthday templates.
- Sign up/sign in and manage owned pages.
- Create a page from a template.
- Edit text, images, supported sections, and theme options.
- Reorder allowed sections and enable/disable optional sections.
- Autosave and recover edits after refresh.
- Preview desktop/mobile.
- Publish with unique URL and public/unlisted/private visibility.
- Recipient views published page without account (public/unlisted).
- Owner can edit, republish, unpublish, duplicate, and delete drafts/pages.

## Out of scope
Freeform canvas, arbitrary HTML/CSS/JS, social network, complex collaboration, autonomous AI editing, custom domains, subscriptions, and broad category launch.

## Core journeys
Creator: landing → template marketplace → preview/select → authenticate → personalize → preview → choose visibility → publish → share → revisit dashboard.
Recipient: open link → view responsive page → optionally interact or leave a moderated wish if enabled.

## Functional requirements
### Marketplace
Category, search/filter, preview, feature list, price/free label. Launch with 3–5 original birthday templates.
### Editor
Section-based controls, media manager, theme presets, live preview, character limits, autosave with revision checking, clear save/error states.
### Publishing
Unique slug; immutable snapshot; republish creates a new version; unpublish revokes public resolution. Unlisted means anyone with link can access, not secure privacy.
### Recipient
Fast, mobile-first, accessible, no forced audio or intrusive popups. Music only after explicit user action.
### Admin
Authorized template create/edit/version/publish/archive; server-side role checks and audit logs.

## Non-functional requirements
Responsive, accessible, performant, privacy-conscious, English/Bangla-ready, secure uploads, observability, UTC timestamps, IANA time zones.

## Success metrics
Template-to-editor conversion, editor completion, time to first publish, autosave failures, publish success, public page performance, repeat creation, abuse/support reports.

## Risks
Scope creep → focus on birthday loop. Editor complexity → constrained sections. Draft leakage → snapshot separation and authorization tests. Storage costs → quotas and lifecycle cleanup. Template drift → version pinning.
