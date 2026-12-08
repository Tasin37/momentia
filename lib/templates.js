import "server-only";
import { db } from "./db.js";

function toMarketplaceTemplate(template, version) {
  return {
    id: template._id,
    slug: template.slug,
    name: template.title,
    category: template.category,
    className: template.className,
    initials: template.initials,
    detail: template.detail,
    description: template.description,
    sortOrder: template.sortOrder,
    templateVersionId: version._id,
    versionNumber: version.versionNumber,
  };
}

export async function getPublishedBirthdayTemplates() {
  const templates = await db
    .collection("templates")
    .find({ categoryId: "birthday", status: "published" })
    .sort({ sortOrder: 1, title: 1 })
    .toArray();

  if (templates.length === 0) {
    return [];
  }

  const versions = await db
    .collection("template_versions")
    .find({
      templateId: { $in: templates.map((template) => template._id) },
      status: "published",
    })
    .sort({ versionNumber: -1 })
    .toArray();

  const latestVersions = new Map();
  for (const version of versions) {
    if (!latestVersions.has(version.templateId)) {
      latestVersions.set(version.templateId, version);
    }
  }

  return templates
    .map((template) => {
      const version = latestVersions.get(template._id);
      return version ? toMarketplaceTemplate(template, version) : null;
    })
    .filter(Boolean);
}

export async function getPublishedBirthdayTemplateBySlug(slug) {
  const template = await db.collection("templates").findOne({
    slug,
    categoryId: "birthday",
    status: "published",
  });

  if (!template) {
    return null;
  }

  const version = await db
    .collection("template_versions")
    .find({
      templateId: template._id,
      status: "published",
    })
    .sort({ versionNumber: -1 })
    .limit(1)
    .next();

  return version ? toMarketplaceTemplate(template, version) : null;
}
