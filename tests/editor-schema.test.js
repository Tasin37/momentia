import assert from "node:assert/strict";
import test from "node:test";
import { birthdayTemplates } from "../lib/birthday-templates.js";
import { validateEditorContent } from "../lib/editor-schema.js";

test("accepts every shipped template's default content", () => {
  for (const template of birthdayTemplates) {
    assert.equal(
      validateEditorContent(
        template.definition.defaultContent,
        template.definition.allowedSectionTypes,
      ),
      null,
    );
  }
});

test("rejects unknown sections and changes to pinned section order", () => {
  const template = birthdayTemplates[0];
  const unknownSection = structuredClone(template.definition.defaultContent);
  unknownSection.sections[1].type = "custom-script";
  assert.match(
    validateEditorContent(unknownSection, template.definition.allowedSectionTypes),
    /invalid content/,
  );

  const movedGreeting = structuredClone(template.definition.defaultContent);
  [movedGreeting.sections[0], movedGreeting.sections[1]] = [
    movedGreeting.sections[1],
    movedGreeting.sections[0],
  ];
  assert.match(
    validateEditorContent(movedGreeting, template.definition.allowedSectionTypes),
    /Required sections/,
  );
});

test("enforces field limits and keeps required sections enabled", () => {
  const template = birthdayTemplates[0];
  const oversizedField = structuredClone(template.definition.defaultContent);
  oversizedField.sections[0].config.recipientName = "a".repeat(61);
  assert.match(
    validateEditorContent(oversizedField, template.definition.allowedSectionTypes),
    /invalid content/,
  );

  const disabledGreeting = structuredClone(template.definition.defaultContent);
  disabledGreeting.sections[0].enabled = false;
  assert.match(
    validateEditorContent(disabledGreeting, template.definition.allowedSectionTypes),
    /Required sections/,
  );
});

test("validates memory entries as bounded plain text", () => {
  const template = birthdayTemplates[2];
  const content = structuredClone(template.definition.defaultContent);
  content.sections[1].config.memories.push({
    id: "memory-first-day",
    title: "A favorite day",
    body: "We laughed all afternoon.",
  });
  assert.equal(
    validateEditorContent(content, template.definition.allowedSectionTypes),
    null,
  );

  content.sections[1].config.memories[0].body = "a".repeat(501);
  assert.match(
    validateEditorContent(content, template.definition.allowedSectionTypes),
    /invalid content/,
  );
});
