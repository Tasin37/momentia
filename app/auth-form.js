"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "../lib/auth-client.js";

export default function AuthForm({ mode, callbackURL = "/dashboard" }) {
  const router = useRouter();
  const isSignUp = mode === "sign-up";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [isPasswordVisible, setIsPasswordVisible] = useState(false);
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSubmit(event) {
    event.preventDefault();
    setError("");
    setIsSubmitting(true);

    try {
      const result = isSignUp
        ? await authClient.signUp.email({
            name: name.trim(),
            email: email.trim(),
            password,
            callbackURL,
          })
        : await authClient.signIn.email({
            email: email.trim(),
            password,
            callbackURL,
          });

      if (result.error) {
        setError(result.error.message);
        return;
      }

      if (!result.data) {
        setError("We couldn’t complete that request. Please try again.");
        return;
      }

      router.replace(callbackURL);
      router.refresh();
    } catch {
      setError("We couldn’t reach the account service. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form className="auth-form" onSubmit={handleSubmit}>
      {isSignUp && (
        <label className="auth-field">
          <span>Your name</span>
          <input
            autoComplete="name"
            maxLength={100}
            name="name"
            onChange={(event) => setName(event.target.value)}
            required
            value={name}
          />
        </label>
      )}
      <label className="auth-field">
        <span>Email address</span>
        <input
          autoComplete="email"
          name="email"
          onChange={(event) => setEmail(event.target.value)}
          required
          type="email"
          value={email}
        />
      </label>
      <div className="auth-field">
        <label htmlFor="auth-password">Password</label>
        <div className="password-input-wrap">
          <input
            autoComplete={isSignUp ? "new-password" : "current-password"}
            id="auth-password"
            maxLength={128}
            minLength={8}
            name="password"
            onChange={(event) => setPassword(event.target.value)}
            required
            type={isPasswordVisible ? "text" : "password"}
            value={password}
          />
          <button
            aria-label={isPasswordVisible ? "Hide password" : "Show password"}
            aria-pressed={isPasswordVisible}
            className="password-visibility"
            onClick={() => setIsPasswordVisible((visible) => !visible)}
            type="button"
          >
            {isPasswordVisible ? "Hide" : "Show"}
          </button>
        </div>
        {isSignUp && <small>Use at least 8 characters.</small>}
      </div>
      {error && (
        <p className="auth-error" role="alert">
          {error}
        </p>
      )}
      <button className="button button-primary auth-submit" disabled={isSubmitting} type="submit">
        {isSubmitting
          ? "One moment…"
          : isSignUp
            ? "Create your account"
            : "Sign in"}
        {!isSubmitting && <span aria-hidden="true">↗</span>}
      </button>
      <p className="auth-switch">
        {isSignUp ? "Already have an account?" : "New to Momentia?"}{" "}
        <Link
          href={
            callbackURL === "/dashboard"
              ? isSignUp
                ? "/sign-in"
                : "/sign-up"
              : `${isSignUp ? "/sign-in" : "/sign-up"}?next=${encodeURIComponent(callbackURL)}`
          }
        >
          {isSignUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
