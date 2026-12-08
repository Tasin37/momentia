import { randomUUID } from "node:crypto";
import { auth } from "../../../lib/auth.js";
import { db, mongoClient } from "../../../lib/db.js";

function jsonError(status, code, message) {
  return Response.json({ error: { code, message } }, { status });
}

export async function POST(request) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return jsonError(401, "UNAUTHENTICATED", "Sign in to start a birthday page.");
  }

  let body;
  try {
    body = await request.json();
  } catch {
    return jsonError(400, "INVALID_REQUEST", "Send a valid JSON request.");
  }

  if (
    !body ||
    typeof body !== "object" ||
    Array.isArray(body) ||
    typeof body.templateVersionId !== "string" ||
    body.templateVersionId.length > 120 ||
    typeof body.title !== "string" ||
    body.title.trim().length === 0 ||
    body.title.trim().length > 120
  ) {
    return jsonError(400, "INVALID_REQUEST", "Choose a design and enter a valid page title.");
  }

  const websiteId = randomUUID();
  const snapshotId = randomUUID();
  const now = new Date();
  const mongoSession = mongoClient.startSession();
  let creationError = null;

  try {
    await mongoSession.withTransaction(async () => {
      const version = await db.collection("template_versions").findOne(
        { _id: body.templateVersionId, status: "published" },
        { session: mongoSession },
      );
      if (!version) {
        creationError = "TEMPLATE_NOT_FOUND";
        return;
      }

      const template = await db.collection("templates").findOne(
        { _id: version.templateId, categoryId: "birthday", status: "published" },
        { session: mongoSession },
      );
      const allowedSectionTypes = version.definition?.allowedSectionTypes;
      const defaultContent = version.definition?.defaultContent;
      const hasValidDefaultContent =
        Array.isArray(allowedSectionTypes) &&
        Array.isArray(defaultContent?.sections) &&
        defaultContent.schemaVersion === version.definition.schemaVersion &&
        defaultContent.sections.every(
          (section) =>
            section &&
            typeof section.type === "string" &&
            allowedSectionTypes.includes(section.type) &&
            typeof section.enabled === "boolean" &&
            section.config &&
            typeof section.config === "object" &&
            !Array.isArray(section.config),
        );
      if (
        !template ||
        !hasValidDefaultContent
      ) {
        creationError = "TEMPLATE_NOT_FOUND";
        return;
      }

      const website = {
        _id: websiteId,
        ownerUserId: session.user.id,
        templateVersionId: version._id,
        title: body.title.trim(),
        slug: null,
        visibility: "private",
        status: "draft",
        draftRevision: 1,
        activePublicationId: null,
        createdAt: now,
        updatedAt: now,
        deletedAt: null,
      };

      await db.collection("websites").insertOne(website, { session: mongoSession });
      await db.collection("website_draft_snapshots").insertOne(
        {
          _id: snapshotId,
          websiteId,
          revision: 1,
          templateVersionId: version._id,
          content: defaultContent,
          createdAt: now,
        },
        { session: mongoSession },
      );
    });

    if (creationError) {
      return jsonError(404, creationError, "That birthday design is no longer available.");
    }

    return Response.json({ data: { websiteId } }, { status: 201 });
  } catch (error) {
    console.error("Failed to create a birthday page draft", {
      name: error instanceof Error ? error.name : "UnknownError",
      code: error?.code,
    });
    return jsonError(500, "DRAFT_CREATION_FAILED", "We couldn’t save your page. Please try again.");
  } finally {
    await mongoSession.endSession();
  }
}
