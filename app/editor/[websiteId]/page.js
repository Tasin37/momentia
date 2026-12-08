import { headers } from "next/headers";
import { notFound, redirect } from "next/navigation";
import EditorWorkspace from "../editor-workspace.js";
import { auth } from "../../../lib/auth.js";
import { db } from "../../../lib/db.js";

export const metadata = {
  title: "Edit your birthday page | Momentia",
  description: "Personalize your birthday page and preview your changes.",
};

export default async function EditorPage({ params }) {
  const { websiteId } = await params;
  const session = await auth.api.getSession({ headers: await headers() });

  if (!session) {
    redirect(`/sign-in?next=${encodeURIComponent(`/editor/${websiteId}`)}`);
  }

  const website = await db.collection("websites").findOne({
    _id: websiteId,
    ownerUserId: session.user.id,
    deletedAt: null,
    status: { $in: ["draft", "published"] },
  });

  if (!website) {
    notFound();
  }

  const [snapshot, templateVersion] = await Promise.all([
    db.collection("website_draft_snapshots").findOne({
      websiteId,
      revision: website.draftRevision,
    }),
    db.collection("template_versions").findOne({
      _id: website.templateVersionId,
    }),
  ]);

  if (!snapshot || !templateVersion) {
    throw new Error("The saved page draft is missing its content or template version.");
  }

  return (
    <EditorWorkspace
      initialDraft={{
        websiteId,
        title: website.title,
        revision: website.draftRevision,
        content: snapshot.content,
        allowedSectionTypes: templateVersion.definition?.allowedSectionTypes || [],
        status: website.status,
        slug: website.slug,
        visibility: website.visibility,
        activePublicationId: website.activePublicationId ?? null,
      }}
    />
  );
}
