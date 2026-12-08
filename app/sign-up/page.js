import Link from "next/link";
import AuthForm from "../auth-form.js";
import { getSafeCallbackURL } from "../../lib/auth-redirect.js";

export const metadata = {
  title: "Create an account | Momentia",
  description: "Create a Momentia account to get started.",
};

export default async function SignUpPage({ searchParams }) {
  const params = await searchParams;
  const callbackURL = getSafeCallbackURL(params?.next);

  return (
    <main className="account-page">
      <header className="account-header">
        <Link className="wordmark" href="/" aria-label="Momentia home">
          <span className="wordmark-mark" aria-hidden="true">m</span>
          momentia
        </Link>
        <Link className="account-back-link" href="/">
          Back to home <span aria-hidden="true">↗</span>
        </Link>
      </header>
      <section className="account-content" aria-labelledby="account-title">
        <div className="account-art account-art-signup" aria-hidden="true">
          <span className="account-art-ring" />
          <span className="account-art-star">✳</span>
          <span className="account-art-heart">♡</span>
          <span className="account-art-note">A LITTLE PLACE<br />FOR YOUR BIG FEELINGS</span>
          <span className="account-art-script">Made<br />with heart.</span>
          <span className="account-art-caption">Start with the people who matter.</span>
        </div>
        <div className="account-panel">
          <div className="eyebrow"><span /> A LITTLE MORE PERSONAL</div>
          <h1 id="account-title">Let’s make<br />something <em>lovely.</em></h1>
          <p className="account-description">
            Create an account and keep your celebrations close.
          </p>
          <AuthForm callbackURL={callbackURL} mode="sign-up" />
        </div>
      </section>
    </main>
  );
}
