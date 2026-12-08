import { randomUUID } from "node:crypto";
import { auth } from "../../../../lib/auth.js";
import { validateEditorContent } from "../../../../lib/editor-schema.js";
import { db, mongoClient } from "../../../../lib/db.js";

function jsonError(status, code, message, details) {
  return Response.json(
    { error: { code, message, ...details } },
    { status },
  );
}

export async function PATCH(request, { params }) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return jsonError(401, "UNAUTHENTICATED", "Sign in to edit this birthday page.");
  }

  const { websiteId } = await params;
  if (typeof websiteId !== "string" || websiteId.length > 60) {
    return jsonError(404, "WEBSITE_NOT_FOUND", "That birthday page could not be found.");
  }

  const contentLength = Number(request.headers.get("content-length") || 0);
  if (contentLength > 100_000) {
    return jsonError(413, "CONTENT_TOO_LARGE", "This page has more content than can be saved.");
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
    typeof body.title !== "string" ||
    body.title.trim().length === 0 ||
    body.title.trim().length > 120 ||
    !body.content ||
    typeof body.content !== "object" ||
    Array.isArray(body.content)
  ) {
    return jsonError(400, "INVALID_REQUEST", "The page title, revision, or content is invalid.");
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

      if (!["draft", "published"].includes(website.status)) {
        outcome = {
          status: 409,
          code: "DRAFT_NOT_EDITABLE",
          message: "This page can no longer be edited.",
        };
        return;
      }

      if (website.draftRevision !== body.expectedRevision) {
        outcome = {
          status: 409,
          code: "REVISION_CONFLICT",
          message: "This draft changed elsewhere. Your edits are still on this device.",
          currentRevision: website.draftRevision,
        };
        return;
      }

      const templateVersion = await db.collection("template_versions").findOne(
        { _id: website.templateVersionId },
        { session: mongoSession },
      );

      if (!templateVersion) {
        outcome = {
          status: 409,
          code: "TEMPLATE_UNAVAILABLE",
          message: "The original design for this draft is unavailable.",
        };
        return;
      }

      const validationError = validateEditorContent(
        body.content,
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

      const now = new Date();
      const nextRevision = body.expectedRevision + 1;
      const update = await db.collection("websites").updateOne(
        {
          _id: websiteId,
          ownerUserId: session.user.id,
          deletedAt: null,
          status: website.status,
          draftRevision: body.expectedRevision,
        },
        {
          $set: {
            title: body.title.trim(),
            draftRevision: nextRevision,
            updatedAt: now,
          },
        },
        { session: mongoSession },
      );

      if (update.matchedCount !== 1) {
        const latestWebsite = await db.collection("websites").findOne(
          { _id: websiteId, ownerUserId: session.user.id, deletedAt: null },
          { projection: { draftRevision: 1 }, session: mongoSession },
        );
        outcome = {
          status: 409,
          code: "REVISION_CONFLICT",
          message: "This draft changed elsewhere. Your edits are still on this device.",
          currentRevision: latestWebsite?.draftRevision,
        };
        return;
      }

      await db.collection("website_draft_snapshots").insertOne(
        {
          _id: randomUUID(),
          websiteId,
          revision: nextRevision,
          templateVersionId: website.templateVersionId,
          content: body.content,
          createdAt: now,
        },
        { session: mongoSession },
      );

      outcome = {
        status: 200,
        data: { revision: nextRevision, updatedAt: now.toISOString() },
      };
    });

    if (!outcome || !outcome.data) {
      return jsonError(
        outcome?.status || 500,
        outcome?.code || "SAVE_FAILED",
        outcome?.message || "The page could not be saved.",
        outcome?.currentRevision === undefined
          ? {}
          : { currentRevision: outcome.currentRevision },
      );
    }

    return Response.json({ data: outcome.data });
  } catch (error) {
    console.error("Failed to save a birthday page draft", {
      name: error instanceof Error ? error.name : "UnknownError",
      code: error?.code,
    });
    return jsonError(500, "SAVE_FAILED", "We couldn’t save your page. Please try again.");
  } finally {
    await mongoSession.endSession();
  }
}
