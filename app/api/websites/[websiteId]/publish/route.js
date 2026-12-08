import { randomUUID } from "node:crypto";
import { auth } from "../../../../../lib/auth.js";
import { db, mongoClient } from "../../../../../lib/db.js";
import { validateEditorContent } from "../../../../../lib/editor-schema.js";
import { isValidPageSlug, publicationVisibilities, slugifyTitle } from "../../../../../lib/publishing.js";

function jsonError(status, code, message, details = {}) {
  return Response.json({ error: { code, message, ...details } }, { status });
}

async function findAvailableGeneratedSlug(base, websiteId, session) {
  for (let suffix = 1; suffix <= 100; suffix += 1) {
    const tail = suffix === 1 ? "" : `-${suffix}`;
    const candidate = `${base.slice(0, 60 - tail.length)}${tail}`;
    const existing = await db.collection("websites").findOne(
      { slug: candidate, _id: { $ne: websiteId } },
      { projection: { _id: 1 }, session },
    );

    if (!existing) {
      return candidate;
    }
  }

  return null;
}

export async function POST(request, { params }) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return jsonError(401, "UNAUTHENTICATED", "Sign in to publish this birthday page.");
  }

  const { websiteId } = await params;
  if (typeof websiteId !== "string" || websiteId.length > 60) {
    return jsonError(404, "WEBSITE_NOT_FOUND", "That birthday page could not be found.");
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
    !Number.isSafeInteger(body.expectedRevision) ||
    body.expectedRevision < 1 ||
    !(
      body.expectedActivePublicationId === null ||
      (typeof body.expectedActivePublicationId === "string" &&
        body.expectedActivePublicationId.length <= 60)
    ) ||
    !publicationVisibilities.includes(body.visibility) ||
    !(body.slug === null || isValidPageSlug(body.slug))
  ) {
    return jsonError(400, "INVALID_REQUEST", "Check the page revision, URL, and visibility.");
  }

  const mongoSession = mongoClient.startSession();
  let outcome = null;

  try {
    await mongoSession.withTransaction(async () => {
      outcome = null;
      const website = await db.collection("websites").findOne(
        {
          _id: websiteId,
          ownerUserId: session.user.id,
          deletedAt: null,
          status: { $in: ["draft", "published"] },
        },
        { session: mongoSession },
      );

      if (!website) {
        outcome = {
          status: 404,
          code: "WEBSITE_NOT_FOUND",
          message: "That birthday page could not be found.",
        };
        return;
      }

      if (website.draftRevision !== body.expectedRevision) {
        outcome = {
          status: 409,
          code: "REVISION_CONFLICT",
          message: "Save the latest page changes before publishing.",
          currentRevision: website.draftRevision,
        };
        return;
      }

      if ((website.activePublicationId ?? null) !== body.expectedActivePublicationId) {
        outcome = {
          status: 409,
          code: "PUBLICATION_CONFLICT",
          message: "The publication changed elsewhere. Refresh before trying again.",
        };
        return;
      }

      const templateVersion = await db.collection("template_versions").findOne(
        { _id: website.templateVersionId },
        { session: mongoSession },
      );
      const snapshot = await db.collection("website_draft_snapshots").findOne(
        { websiteId, revision: body.expectedRevision },
        { session: mongoSession },
      );

      if (!templateVersion || !snapshot) {
        outcome = {
          status: 409,
          code: "DRAFT_UNAVAILABLE",
          message: "The latest saved draft is unavailable. Try saving again.",
        };
        return;
      }

      const validationError = validateEditorContent(
        snapshot.content,
        templateVersion.definition?.allowedSectionTypes,
      );
      if (validationError) {
        outcome = {
          status: 400,
          code: "INVALID_CONTENT",
          message: validationError,
        };
        return;
      }

      const slug =
        body.slug ||
        (await findAvailableGeneratedSlug(slugifyTitle(website.title), websiteId, mongoSession));
      if (!slug) {
        outcome = {
          status: 409,
          code: "SLUG_UNAVAILABLE",
          message: "We couldn’t find an available page address. Choose a different one.",
        };
        return;
      }

      const existingSlug = await db.collection("websites").findOne(
        { slug, _id: { $ne: websiteId } },
        { projection: { _id: 1 }, session: mongoSession },
      );
      if (existingSlug) {
        outcome = {
          status: 409,
          code: "SLUG_UNAVAILABLE",
          message: "That page address is already in use. Choose another one.",
        };
        return;
      }

      const latestPublication = await db
        .collection("website_publications")
        .find({ websiteId }, { session: mongoSession })
        .sort({ publicationNumber: -1 })
        .limit(1)
        .next();
      const publicationNumber = (latestPublication?.publicationNumber || 0) + 1;
      const publicationId = randomUUID();
      const publishedAt = new Date();
      const update = await db.collection("websites").updateOne(
        {
          _id: websiteId,
          ownerUserId: session.user.id,
          deletedAt: null,
          status: { $in: ["draft", "published"] },
          draftRevision: body.expectedRevision,
          activePublicationId: body.expectedActivePublicationId,
        },
        {
          $set: {
            activePublicationId: publicationId,
            slug,
            visibility: body.visibility,
            status: "published",
            publishedAt,
            updatedAt: publishedAt,
          },
        },
        { session: mongoSession },
      );

      if (update.matchedCount !== 1) {
        outcome = {
          status: 409,
          code: "PUBLICATION_CONFLICT",
          message: "The publication changed elsewhere. Refresh before trying again.",
        };
        return;
      }

      await db.collection("website_publications").insertOne(
        {
          _id: publicationId,
          websiteId,
          publicationNumber,
          title: website.title,
          templateVersionId: website.templateVersionId,
          content: snapshot.content,
          visibility: body.visibility,
          slug,
          publisherId: session.user.id,
          publishedAt,
          unpublishedAt: null,
        },
        { session: mongoSession },
      );

      outcome = {
        status: 201,
        data: {
          publicationId,
          publicationNumber,
          slug,
          visibility: body.visibility,
          path: `/p/${slug}`,
        },
      };
    });

    if (!outcome || !outcome.data) {
      return jsonError(
        outcome?.status || 500,
        outcome?.code || "PUBLISH_FAILED",
        outcome?.message || "The page could not be published.",
        outcome?.currentRevision === undefined
          ? {}
          : { currentRevision: outcome.currentRevision },
      );
    }

    return Response.json({ data: outcome.data }, { status: 201 });
  } catch (error) {
    if (error?.code === 11000) {
      return jsonError(
        409,
        "SLUG_UNAVAILABLE",
        "That page address is already in use. Choose another one.",
      );
    }

    console.error("Failed to publish a birthday page", {
      name: error instanceof Error ? error.name : "UnknownError",
      code: error?.code,
    });
    return jsonError(500, "PUBLISH_FAILED", "We couldn’t publish your page. Please try again.");
  } finally {
    await mongoSession.endSession();
  }
}
