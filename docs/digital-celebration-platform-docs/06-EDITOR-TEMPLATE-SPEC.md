# Editor and Template Specification

## Principle
A guided section-based editor gives users control over content while the platform controls layout, responsive behavior, typography and interactions.

## Template definition
Each immutable version contains template ID/version, category, localized metadata keys, preview assets, theme tokens, allowed section types, default order, per-section schemas, interaction settings and runtime compatibility. No executable user code.

## Initial section registry
`birthday-hero`, `countdown`, `memory-gallery`, `memory-timeline`, `personal-letter`, `gift-reveal`, `birthday-cake`, `wishes`, `closing-message`, `music-control`.

Each section has strict config schema, defaults, limits and renderer. Example: hero has recipient name, heading, subtitle and image ID; gallery has media IDs/captions/layout preset; countdown has target date/time and IANA zone; music has approved track reference and explicit play control.

## Example content
```json
{
  "schemaVersion": 1,
  "sections": [
    {
      "id": "section_uuid",
      "type": "birthday-hero",
      "enabled": true,
      "config": {
        "recipientName": "Ayesha",
        "heading": "Happy Birthday!",
        "subtitle": "A little page made just for you"
      }
    }
  ],
  "theme": { "preset": "rose-gold" }
}
```

## Layout
Desktop: top toolbar (title/save/preview/publish), left section list, center preview, right properties/media panel.
Mobile: full-screen preview with bottom navigation or sheet for Sections, Edit, Theme and Preview.

## Behavior
Required sections cannot be removed. Optional sections can be enabled/disabled. Reordering is constrained by template rules. Show field limits. Autosave is debounced and revision-aware. Failed saves preserve local edits. Preview and public renderer share schema and rendering components.

## Rendering safety
Use a registry of known section types. Unknown types fail safely. Escape user text. Prefer plain text over rich text; sanitize strictly if rich text is added. Provide responsive images, alt text, semantic structure and reduced-motion support.

Launch with 3–5 distinct, original birthday templates.
