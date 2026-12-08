"use client";

import { useRouter } from "next/navigation";
import { useState } from "react";
import { authClient } from "../../lib/auth-client.js";

export default function SignOutButton() {
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleSignOut() {
    setError("");
    setIsSubmitting(true);

    try {
      const result = await authClient.signOut();

      if (result.error) {
        setError(result.error.message);
        return;
      }

      router.replace("/sign-in");
      router.refresh();
    } catch {
      setError("We couldn’t sign you out. Please try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="sign-out-wrap">
      <button className="sign-out-button" disabled={isSubmitting} onClick={handleSignOut} type="button">
        {isSubmitting ? "Signing out…" : "Sign out"}
      </button>
      {error && <p className="dashboard-error" role="alert">{error}</p>}
    </div>
  );
}
