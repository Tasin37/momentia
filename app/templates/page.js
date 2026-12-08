import Link from "next/link";
import { connection } from "next/server";
import TemplateMarketplace from "./template-marketplace.js";
import { getPublishedBirthdayTemplates } from "../../lib/templates.js";

export const metadata = {
  title: "Birthday designs | Momentia",
  description: "Find a birthday page design that feels right for your favorite person.",
};

export default async function TemplatesPage() {
  await connection();
  const templates = await getPublishedBirthdayTemplates();

  return (
    <main className="marketplace-page">
      <header className="site-header">
        <Link className="wordmark" href="/" aria-label="Momentia home">
          <span className="wordmark-mark" aria-hidden="true">m</span>
          momentia
        </Link>
        <nav className="desktop-nav" aria-label="Main navigation">
          <Link href="/templates">Birthday designs</Link>
          <Link href="/#how-it-works">How it works</Link>
        </nav>
        <Link className="header-link" href="/sign-in">
          Sign in <span aria-hidden="true">↗</span>
        </Link>
      </header>
      <section className="marketplace-content" aria-labelledby="marketplace-title">
        <div className="eyebrow"><span /> THE BIRTHDAY COLLECTION</div>
        <h1 id="marketplace-title">Find a feeling<br />that feels like <em>them.</em></h1>
        <p className="marketplace-intro">
          Start with a thoughtful design, then make the words, colors, and
          little details your own.
        </p>
        {templates.length > 0 ? (
          <TemplateMarketplace templates={templates} />
        ) : (
          <p className="marketplace-empty" role="status">
            Birthday designs are being prepared. Please check back soon.
          </p>
        )}
      </section>
      <footer className="site-footer">
        <Link className="wordmark footer-wordmark" href="/">
          <span className="wordmark-mark" aria-hidden="true">m</span>
          momentia
        </Link>
        <p>For all the people who make life feel like something.</p>
        <Link href="/">Back to Momentia</Link>
      </footer>
    </main>
  );
}
