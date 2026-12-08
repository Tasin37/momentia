# AI Feature Specification (Post-MVP)

## Purpose
An optional writing assistant helps users express their own feelings. It does not take control of the page or perform irreversible actions.

## Features
Birthday message generation; tone rewrite (heartfelt, playful, elegant, short); title/closing suggestions; personal letter draft; translation; short gallery captions.

## Flow
User selects a helper → supplies task/context → server rate-limits and validates → provider adapter generates → server validates output length/schema/language → user reviews → user explicitly applies or discards.

## Constraints
AI cannot publish/unpublish/delete, change visibility, purchase, or modify account settings. Do not send unrelated personal data or private media. Label generated suggestions. Keep provider keys server-side. Offer fallback on provider failure.

## Architecture
Provider-neutral interface, e.g. `generateText({ task, locale, tone, context })`. Normalize responses. Store only necessary usage/operational metadata; avoid retaining sensitive prompts.

## Quality
Enforce output limits, language and tone. Reject malformed output. Test prompt injection and attempts to reveal secrets or bypass system constraints.
