"use client";

import { usePathname, useRouter } from "next/navigation";
import { useState } from "react";

export default function CreateDraftButton({ templateName, templateVersionId }) {
  const pathname = usePathname();
  const router = useRouter();
  const [error, setError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function createDraft() {
    setError("");
    setIsSubmitting(true);

    try {
      const response = await fetch("/api/websites", {
        method: "POST",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          templateVersionId,
          title: `${templateName} birthday page`,
        }),
      });
      const result = await response.json();

      if (response.status === 401) {
        router.push(`/sign-in?next=${encodeURIComponent(pathname)}`);
        return;
      }

      if (!response.ok) {
        setError(result.error?.message || "We couldn’t start that page. Please try again.");
        return;
      }

      router.push("/dashboard?created=1");
    } catch {
      setError("We couldn’t reach Momentia. Check your connection and try again.");
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div className="create-draft-action">
      <button
        className="button button-primary"
        disabled={isSubmitting}
        onClick={createDraft}
        type="button"
      >
        {isSubmitting ? "Starting your page…" : "Start with this design"}
        {!isSubmitting && <span aria-hidden="true">↗</span>}
      </button>
      {error && <p className="auth-error" role="alert">{error}</p>}
    </div>
  );
}
