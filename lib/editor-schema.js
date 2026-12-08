export const themePresets = [
  { id: "rose-garden", label: "Rose garden" },
  { id: "garden-party", label: "Garden party" },
  { id: "golden-hour", label: "Golden hour" },
];

export const sectionRegistry = {
  "birthday-hero": {
    label: "Birthday greeting",
    required: true,
    fields: [
      { key: "recipientName", label: "Recipient name", maxLength: 60 },
      { key: "heading", label: "Main greeting", maxLength: 80 },
      { key: "subtitle", label: "Short message", maxLength: 160 },
    ],
  },
  "personal-letter": {
    label: "Personal note",
    fields: [
      { key: "heading", label: "Heading", maxLength: 100 },
      { key: "body", label: "Your note", maxLength: 2000, multiline: true },
    ],
  },
  "closing-message": {
    label: "Closing message",
    required: true,
    fields: [{ key: "message", label: "Message", maxLength: 240 }],
  },
  "birthday-cake": {
    label: "Birthday cake",
    fields: [
      { key: "heading", label: "Heading", maxLength: 100 },
      { key: "message", label: "Message", maxLength: 240 },
    ],
  },
  wishes: {
    label: "Birthday wishes",
    fields: [
      { key: "heading", label: "Heading", maxLength: 100 },
      { key: "message", label: "Message", maxLength: 500, multiline: true },
    ],
  },
  "memory-timeline": {
    label: "Shared memories",
    fields: [{ key: "heading", label: "Heading", maxLength: 100 }],
    memories: true,
  },
};

const requiredSectionTypes = new Set(
  Object.entries(sectionRegistry)
    .filter(([, definition]) => definition.required)
    .map(([type]) => type),
);
const validThemePresets = new Set(themePresets.map((theme) => theme.id));

function isRecord(value) {
  return value !== null && typeof value === "object" && !Array.isArray(value);
}

function validateSectionConfig(type, config) {
  const definition = sectionRegistry[type];
  if (!definition || !isRecord(config)) {
    return false;
  }

  const fieldKeys = definition.fields.map((field) => field.key);
  const expectedKeys = definition.memories ? [...fieldKeys, "memories"] : fieldKeys;
  if (
    Object.keys(config).length !== expectedKeys.length ||
    expectedKeys.some((key) => !Object.hasOwn(config, key))
  ) {
    return false;
  }

  if (
    definition.fields.some(
      (field) =>
        typeof config[field.key] !== "string" ||
        config[field.key].length > field.maxLength,
    )
  ) {
    return false;
  }

  if (!definition.memories) {
    return true;
  }

  return (
    Array.isArray(config.memories) &&
    config.memories.length <= 12 &&
    config.memories.every(
      (memory) =>
        isRecord(memory) &&
        typeof memory.id === "string" &&
        /^[a-zA-Z0-9_-]{1,60}$/.test(memory.id) &&
        typeof memory.title === "string" &&
        memory.title.length <= 80 &&
        typeof memory.body === "string" &&
        memory.body.length <= 500 &&
        Object.keys(memory).length === 3 &&
        ["id", "title", "body"].every((key) => Object.hasOwn(memory, key)),
    ) &&
    new Set(config.memories.map((memory) => memory.id)).size === config.memories.length
  );
}

export function validateEditorContent(content, allowedSectionTypes) {
  if (
    !isRecord(content) ||
    content.schemaVersion !== 1 ||
    !isRecord(content.theme) ||
    Object.keys(content.theme).length !== 1 ||
    !validThemePresets.has(content.theme.preset) ||
    !Array.isArray(content.sections) ||
    content.sections.length === 0 ||
    content.sections.length > 10 ||
    !Array.isArray(allowedSectionTypes)
  ) {
    return "The page content is incomplete or invalid.";
  }

  const ids = new Set();
  const sectionTypes = new Set();
  for (const section of content.sections) {
    if (
      !isRecord(section) ||
      typeof section.id !== "string" ||
      !/^[a-zA-Z0-9_-]{1,60}$/.test(section.id) ||
      ids.has(section.id) ||
      typeof section.type !== "string" ||
      !allowedSectionTypes.includes(section.type) ||
      !sectionRegistry[section.type] ||
      sectionTypes.has(section.type) ||
      typeof section.enabled !== "boolean" ||
      !validateSectionConfig(section.type, section.config) ||
      Object.keys(section).length !== 4 ||
      !["id", "type", "enabled", "config"].every((key) => Object.hasOwn(section, key))
    ) {
      return "One of the page sections has invalid content.";
    }

    ids.add(section.id);
    sectionTypes.add(section.type);
  }

  for (const type of allowedSectionTypes) {
    if (requiredSectionTypes.has(type)) {
      const requiredIndex = content.sections.findIndex((section) => section.type === type);
      const expectedIndex =
        type === "birthday-hero" ? 0 : content.sections.length - 1;
      if (requiredIndex !== expectedIndex || !content.sections[requiredIndex].enabled) {
        return "Required sections must stay enabled and in their template positions.";
      }
    }
  }

  return null;
}
