import { auth } from "../../../../../lib/auth.js";
import { db, mongoClient } from "../../../../../lib/db.js";

function jsonError(status, code, message) {
  return Response.json({ error: { code, message } }, { status });
}

export async function POST(request, { params }) {
  const session = await auth.api.getSession({ headers: request.headers });
  if (!session) {
    return jsonError(401, "UNAUTHENTICATED", "Sign in to unpublish this birthday page.");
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
    typeof body.expectedActivePublicationId !== "string" ||
    body.expectedActivePublicationId.length > 60
  ) {
    return jsonError(400, "INVALID_REQUEST", "The active publication is required.");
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
          status: "published",
          activePublicationId: body.expectedActivePublicationId,
        },
        { session: mongoSession },
      );

      if (!website) {
        outcome = {
          status: 409,
          code: "PUBLICATION_CONFLICT",
          message: "This page is no longer published or has changed elsewhere.",
        };
        return;
      }

      const now = new Date();
      const update = await db.collection("websites").updateOne(
        {
          _id: websiteId,
          ownerUserId: session.user.id,
          deletedAt: null,
          status: "published",
          activePublicationId: body.expectedActivePublicationId,
        },
        {
          $set: {
            activePublicationId: null,
            slug: null,
            visibility: "private",
            status: "draft",
            updatedAt: now,
          },
        },
        { session: mongoSession },
      );

      if (update.matchedCount !== 1) {
        outcome = {
          status: 409,
          code: "PUBLICATION_CONFLICT",
          message: "This page changed elsewhere. Refresh before trying again.",
        };
        return;
      }

      const publicationUpdate = await db.collection("website_publications").updateOne(
        {
          _id: body.expectedActivePublicationId,
          websiteId,
          unpublishedAt: null,
        },
        { $set: { unpublishedAt: now } },
        { session: mongoSession },
      );

      if (publicationUpdate.matchedCount !== 1) {
        throw new Error("Active publication record is missing during unpublish.");
      }

      outcome = { status: 200, data: { unpublished: true } };
    });

    if (!outcome || !outcome.data) {
      return jsonError(
        outcome?.status || 500,
        outcome?.code || "UNPUBLISH_FAILED",
        outcome?.message || "The page could not be unpublished.",
      );
    }

    return Response.json({ data: outcome.data });
  } catch (error) {
    console.error("Failed to unpublish a birthday page", {
      name: error instanceof Error ? error.name : "UnknownError",
      code: error?.code,
    });
    return jsonError(500, "UNPUBLISH_FAILED", "We couldn’t unpublish your page. Please try again.");
  } finally {
    await mongoSession.endSession();
  }
}
