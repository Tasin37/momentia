"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "../lib/auth-client.js";

export default function AuthForm({ mode }) {
  const router = useRouter();
  const isSignUp = mode === "sign-up";
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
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
            callbackURL: "/dashboard",
          })
        : await authClient.signIn.email({
            email: email.trim(),
            password,
            callbackURL: "/dashboard",
          });

      if (result.error) {
        setError(result.error.message);
        return;
      }

      if (!result.data) {
        setError("We couldn’t complete that request. Please try again.");
        return;
      }

      router.replace("/dashboard");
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
      <label className="auth-field">
        <span>Password</span>
        <input
          autoComplete={isSignUp ? "new-password" : "current-password"}
          maxLength={128}
          minLength={8}
          name="password"
          onChange={(event) => setPassword(event.target.value)}
          required
          type="password"
          value={password}
        />
        {isSignUp && <small>Use at least 8 characters.</small>}
      </label>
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
        <Link href={isSignUp ? "/sign-in" : "/sign-up"}>
          {isSignUp ? "Sign in" : "Create an account"}
        </Link>
      </p>
    </form>
  );
}
