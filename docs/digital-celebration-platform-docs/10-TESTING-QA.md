# Testing and QA

## Layers
Unit: schemas, slug rules, visibility and template compatibility.
Integration: repositories, transactions, authz and upload lifecycle.
E2E: signup, create, edit, autosave, publish, share and unpublish.
Security: IDOR/BOLA, draft leakage, cache isolation, malicious upload and XSS.
Accessibility: keyboard, focus, labels, contrast and reduced motion.
Performance: recipient page, image delivery and editor bundle.

## Acceptance scenarios
1. Anonymous visitor browses published templates.
2. User creates a page from an available template.
3. User A cannot read or mutate User B's website by changing IDs.
4. Correct autosave revision increments.
5. Stale revision returns conflict and preserves server data.
6. Invalid section type/config is rejected.
7. Publish creates immutable snapshot.
8. Public page shows active publication, not unsaved draft.
9. Unpublish revokes public access.
10. Private page denies unauthorized visitors even with URL.
11. Spoofed/oversized uploads rejected.
12. Service-role secrets absent from client bundle and responses.
13. AI suggestion is not applied without user action.

## Definition of done
Requirements implemented; server authz; validation/errors; tests for rules/security; no committed secrets; accessibility/responsive checks; lint/build pass; database setup reproducible; docs updated.

## Release checklist
Verify production environment variables, backups, storage policies/quotas, auth callbacks, domain/TLS, cache invalidation, monitoring, privacy/abuse pages and desktop/mobile smoke tests.
