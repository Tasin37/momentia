import Link from "next/link";
import { connection } from "next/server";
import { notFound } from "next/navigation";
import CreateDraftButton from "./create-draft-button.js";
import TemplateArtwork from "../../template-artwork.js";
import { getPublishedBirthdayTemplateBySlug } from "../../../lib/templates.js";

export async function generateMetadata({ params }) {
  await connection();
  const { slug } = await params;
  const template = await getPublishedBirthdayTemplateBySlug(slug);
  return {
    title: template ? `${template.name} | Momentia` : "Birthday design | Momentia",
    description: template?.description || "Explore a birthday page design from Momentia.",
  };
}

export default async function TemplateDetailPage({ params }) {
  await connection();
  const { slug } = await params;
  const template = await getPublishedBirthdayTemplateBySlug(slug);

  if (!template) {
    notFound();
  }

  return (
    <main className="template-detail-page">
      <header className="site-header">
        <Link className="wordmark" href="/" aria-label="Momentia home">
          <span className="wordmark-mark" aria-hidden="true">m</span>
          momentia
        </Link>
        <Link className="account-back-link" href="/templates">
          All birthday designs <span aria-hidden="true">↗</span>
        </Link>
      </header>
      <section className="template-detail-content">
        <div className="template-detail-art">
          <div className="template-preview">
            <TemplateArtwork style={template} />
          </div>
          <p>Preview of “{template.name}”</p>
        </div>
        <div className="template-detail-copy">
          <div className="eyebrow"><span /> {template.category.toUpperCase()}</div>
          <h1>{template.name}</h1>
          <p className="template-detail-description">{template.description}</p>
          <ul className="template-feature-list">
            <li>Make the message personal with your own words.</li>
            <li>Your first draft is private and saved to your account.</li>
            <li>Start free; you can make it yours as you go.</li>
          </ul>
          <CreateDraftButton
            templateName={template.name}
            templateVersionId={template.templateVersionId}
          />
          <p className="template-detail-footnote">
            Sign in or create an account to save your page.
          </p>
        </div>
      </section>
    </main>
  );
}
