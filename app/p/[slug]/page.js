import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import BirthdayPageRenderer from "../../birthday-page-renderer.js";
import { auth } from "../../../lib/auth.js";
import { validateEditorContent } from "../../../lib/editor-schema.js";
import { getActivePublicationBySlug } from "../../../lib/publications.js";
import { headers } from "next/headers";

export async function generateMetadata({ params }) {
  await connection();
  const { slug } = await params;
  const page = await getActivePublicationBySlug(slug);

  if (!page) {
    return { title: "Birthday page | Momentia", robots: { index: false, follow: false } };
  }

  if (page.publication.visibility === "private") {
    return { title: "Private birthday page | Momentia", robots: { index: false, follow: false } };
  }

  const isPublic = page.publication.visibility === "public";
  return {
    title: `${page.publication.title} | Momentia`,
    description: "A birthday page made with love.",
    robots: { index: isPublic, follow: isPublic },
  };
}

export default async function RecipientPage({ params }) {
  await connection();
  const { slug } = await params;
  const page = await getActivePublicationBySlug(slug);

  if (!page) {
    notFound();
  }

  if (page.publication.visibility === "private") {
    const session = await auth.api.getSession({ headers: await headers() });
    if (!session || session.user.id !== page.website.ownerUserId) {
      notFound();
    }
  }

  const validationError = validateEditorContent(
    page.publication.content,
    page.templateVersion.definition?.allowedSectionTypes,
  );
  if (validationError) {
    throw new Error("The published page contains invalid template content.");
  }

  return (
    <main className="public-recipient-page">
      <header className="public-page-header">
        <Link className="wordmark" href="/" aria-label="Momentia home">
          <span className="wordmark-mark" aria-hidden="true">m</span>
          momentia
        </Link>
        <span>A birthday page made just for you</span>
      </header>
      <div className="public-page-content">
        <BirthdayPageRenderer content={page.publication.content} title={page.publication.title} />
      </div>
      <footer className="public-page-footer">
        Made with a little more heart on <Link href="/">Momentia</Link>
      </footer>
    </main>
  );
}
