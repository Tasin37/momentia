import Link from "next/link";
import AuthForm from "../auth-form.js";
import { getSafeCallbackURL } from "../../lib/auth-redirect.js";

export const metadata = {
  title: "Sign in | Momentia",
  description: "Sign in to your Momentia account.",
};

export default async function SignInPage({ searchParams }) {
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
        <div className="account-art" aria-hidden="true">
          <span className="account-art-ring" />
          <span className="account-art-star">✳</span>
          <span className="account-art-heart">♡</span>
          <span className="account-art-note">A LITTLE PLACE<br />FOR YOUR BIG FEELINGS</span>
          <span className="account-art-script">Welcome<br />back.</span>
          <span className="account-art-caption">Your people are worth celebrating.</span>
        </div>
        <div className="account-panel">
          <div className="eyebrow"><span /> YOUR MOMENTIA SPACE</div>
          <h1 id="account-title">Good to have<br />you <em>back.</em></h1>
          <p className="account-description">
            Sign in to pick up where your good ideas left off.
          </p>
          <AuthForm callbackURL={callbackURL} mode="sign-in" />
        </div>
      </section>
    </main>
  );
}
