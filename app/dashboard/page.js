import Link from "next/link";
import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { auth } from "../../lib/auth.js";
import { db } from "../../lib/db.js";
import SignOutButton from "./sign-out-button.js";

export const metadata = {
  title: "Your dashboard | Momentia",
  description: "Manage your Momentia celebrations.",
};

export default async function DashboardPage() {
  const session = await auth.api.getSession({
    headers: await headers(),
  });

  if (!session) {
    redirect("/sign-in");
  }

  const websites = await db
    .collection("websites")
    .find({ ownerUserId: session.user.id, deletedAt: null })
    .sort({ updatedAt: -1 })
    .limit(50)
    .toArray();

  return (
    <main className="dashboard-page">
      <header className="dashboard-header">
        <Link className="wordmark" href="/" aria-label="Momentia home">
          <span className="wordmark-mark" aria-hidden="true">m</span>
          momentia
        </Link>
        <div className="dashboard-user">
          <span className="dashboard-user-name">{session.user.name}</span>
          <SignOutButton />
        </div>
      </header>

      <section className="dashboard-content" aria-labelledby="dashboard-title">
        <div className="dashboard-intro">
          <div>
            <div className="eyebrow"><span /> YOUR LITTLE CORNER</div>
            <h1 id="dashboard-title">Hello, <em>{session.user.name.split(" ")[0]}.</em></h1>
            <p>All the people and moments you’re celebrating, in one place.</p>
          </div>
          <Link className="button button-primary" href="/templates">
            Find a birthday design <span aria-hidden="true">↗</span>
          </Link>
        </div>

        {websites.length > 0 ? (
          <div className="dashboard-list" aria-label="Your celebration pages">
            {websites.map((website) => (
              <article className="dashboard-card" key={website._id.toString()}>
                <div className="dashboard-card-mark" aria-hidden="true">♡</div>
                <div className="dashboard-card-copy">
                  <h2>{website.title || "Untitled celebration"}</h2>
                  <p>
                    {website.status || "Draft"}
                    {website.updatedAt
                      ? ` · Updated ${new Intl.DateTimeFormat("en", {
                          dateStyle: "medium",
                        }).format(new Date(website.updatedAt))}`
                      : ""}
                  </p>
                </div>
                <div className="dashboard-card-actions">
                  {["draft", "published"].includes(website.status) && (
                    <Link
                      className="dashboard-edit-link"
                      href={`/editor/${encodeURIComponent(website._id.toString())}`}
                    >
                      {website.status === "published" ? "Edit page" : "Edit draft"}
                      <span aria-hidden="true">↗</span>
                    </Link>
                  )}
                  {website.status === "published" && website.slug && (
                    <Link className="dashboard-view-link" href={`/p/${website.slug}`}>
                      View page <span aria-hidden="true">↗</span>
                    </Link>
                  )}
                </div>
              </article>
            ))}
          </div>
        ) : (
          <div className="dashboard-empty">
            <span className="dashboard-empty-flower" aria-hidden="true">✿</span>
            <h2>Your first celebration starts here.</h2>
            <p>
              Your saved pages will show up here. Choose a birthday style to
              start imagining what you could make.
            </p>
            <Link className="text-link" href="/templates">
              Explore birthday styles <span aria-hidden="true">↗</span>
            </Link>
          </div>
        )}
      </section>
      <footer className="dashboard-footer">
        <span>For all the people who make life feel like something.</span>
        <Link href="/">Back to Momentia</Link>
      </footer>
    </main>
  );
}
