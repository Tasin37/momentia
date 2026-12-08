import "server-only";
import { db } from "./db.js";

export async function getActivePublicationBySlug(slug) {
  const website = await db.collection("websites").findOne(
    {
      slug,
      status: "published",
      deletedAt: null,
      activePublicationId: { $type: "string" },
    },
    {
      projection: {
        _id: 1,
        ownerUserId: 1,
        title: 1,
        slug: 1,
        visibility: 1,
        activePublicationId: 1,
      },
    },
  );

  if (!website) {
    return null;
  }

  const publication = await db.collection("website_publications").findOne({
    _id: website.activePublicationId,
    websiteId: website._id,
    slug: website.slug,
    visibility: website.visibility,
    unpublishedAt: null,
  });

  if (!publication) {
    return null;
  }

  const templateVersion = await db.collection("template_versions").findOne({
    _id: publication.templateVersionId,
  });

  if (!templateVersion) {
    return null;
  }

  return { website, publication, templateVersion };
}
