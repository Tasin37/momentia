"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import { QRCodeSVG } from "qrcode.react";
import BirthdayPageRenderer from "../birthday-page-renderer.js";
import { sectionRegistry, themePresets } from "../../lib/editor-schema.js";
import { isValidPageSlug, slugifyTitle } from "../../lib/publishing.js";

const SAVE_MESSAGES = {
  saved: "All changes saved",
  saving: "Saving your changes…",
  unsaved: "Unsaved changes",
  conflict: "Save conflict",
  error: "Could not save",
};

function moveItem(items, from, to) {
  const updated = [...items];
  const [item] = updated.splice(from, 1);
  updated.splice(to, 0, item);
  return updated;
}

export default function EditorWorkspace({ initialDraft }) {
  const [title, setTitle] = useState(initialDraft.title);
  const [content, setContent] = useState(initialDraft.content);
  const [revision, setRevision] = useState(initialDraft.revision);
  const [selectedSectionId, setSelectedSectionId] = useState(
    initialDraft.content.sections[0]?.id || "",
  );
  const [saveState, setSaveState] = useState("saved");
  const [saveError, setSaveError] = useState("");
  const [mobileView, setMobileView] = useState("preview");
  const [previewSize, setPreviewSize] = useState("desktop");
  const [isPublished, setIsPublished] = useState(initialDraft.status === "published");
  const [activePublicationId, setActivePublicationId] = useState(
    initialDraft.activePublicationId,
  );
  const [slug, setSlug] = useState(initialDraft.slug || slugifyTitle(initialDraft.title));
  const [visibility, setVisibility] = useState(initialDraft.visibility || "public");
  const [shareUrl, setShareUrl] = useState("");
  const [shareMessage, setShareMessage] = useState("");
  const [showPublishDialog, setShowPublishDialog] = useState(false);
  const [isPublishing, setIsPublishing] = useState(false);
  const [publishError, setPublishError] = useState("");
  const [publicationMessage, setPublicationMessage] = useState("");
  const titleRef = useRef(title);
  const contentRef = useRef(content);
  const revisionRef = useRef(revision);
  const editVersionRef = useRef(0);
  const timerRef = useRef(null);
  const isSavingRef = useRef(false);
  const conflictRef = useRef(false);
  const storedSlugRef = useRef(initialDraft.slug);
  const slugManuallyEditedRef = useRef(Boolean(initialDraft.slug));

  useEffect(() => {
    if (isPublished && storedSlugRef.current) {
      setShareUrl(new URL(`/p/${storedSlugRef.current}`, window.location.origin).toString());
    }
  }, [isPublished]);

  useEffect(
    () => () => {
      if (timerRef.current) {
        clearTimeout(timerRef.current);
      }
    },
    [],
  );

  function queueSave() {
    if (timerRef.current) {
      clearTimeout(timerRef.current);
    }

    timerRef.current = setTimeout(() => {
      timerRef.current = null;
      void saveDraft();
    }, 750);
  }

  function markChanged() {
    editVersionRef.current += 1;

    if (conflictRef.current) {
      setSaveState("conflict");
      return;
    }

    setSaveError("");
    setSaveState("unsaved");
    queueSave();
  }

  function updateTitle(value) {
    titleRef.current = value;
    setTitle(value);
    if (!storedSlugRef.current && !slugManuallyEditedRef.current) {
      setSlug(slugifyTitle(value));
    }
    markChanged();
  }

  function updateContent(update) {
    const updatedContent = update(contentRef.current);
    contentRef.current = updatedContent;
    setContent(updatedContent);
    markChanged();
  }

  function openPublishDialog() {
    if (!slugManuallyEditedRef.current && !storedSlugRef.current) {
      setSlug(slugifyTitle(title));
    }
    setPublishError("");
    setPublicationMessage("");
    setShowPublishDialog(true);
  }

  async function publishPage(event) {
    event.preventDefault();
    setPublishError("");
    setPublicationMessage("");

    if (saveState !== "saved") {
      setPublishError("Wait for all edits to save before publishing.");
      return;
    }
    if (slugManuallyEditedRef.current && !isValidPageSlug(slug)) {
      setPublishError("Use 3–60 lowercase letters, numbers, and single hyphens for the page address.");
      return;
    }

    setIsPublishing(true);
    try {
      const response = await fetch(
        `/api/websites/${encodeURIComponent(initialDraft.websiteId)}/publish`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({
            expectedRevision: revisionRef.current,
            expectedActivePublicationId: activePublicationId,
            slug: slugManuallyEditedRef.current ? slug : storedSlugRef.current || null,
            visibility,
          }),
        },
      );
      const result = await response.json();

      if (!response.ok) {
        setPublishError(result.error?.message || "We couldn’t publish your page. Please try again.");
        return;
      }

      const publishedUrl = new URL(result.data.path, window.location.origin).toString();
      storedSlugRef.current = result.data.slug;
      slugManuallyEditedRef.current = true;
      setSlug(result.data.slug);
      setShareUrl(publishedUrl);
      setVisibility(result.data.visibility);
      setActivePublicationId(result.data.publicationId);
      setIsPublished(true);
      setPublicationMessage("Your page is published.");
      setShowPublishDialog(false);
    } catch {
      setPublishError("We couldn’t reach Momentia. Your saved draft is unchanged.");
    } finally {
      setIsPublishing(false);
    }
  }

  async function unpublishPage() {
    if (
      !activePublicationId ||
      !window.confirm("Unpublish this page? Its current link will stop working.")
    ) {
      return;
    }

    setPublishError("");
    setPublicationMessage("");
    setIsPublishing(true);
    try {
      const response = await fetch(
        `/api/websites/${encodeURIComponent(initialDraft.websiteId)}/unpublish`,
        {
          method: "POST",
          headers: { "content-type": "application/json" },
          body: JSON.stringify({ expectedActivePublicationId: activePublicationId }),
        },
      );
      const result = await response.json();

      if (!response.ok) {
        setPublishError(result.error?.message || "We couldn’t unpublish your page. Please try again.");
        return;
      }

      storedSlugRef.current = null;
      slugManuallyEditedRef.current = false;
      setSlug(slugifyTitle(titleRef.current));
      setActivePublicationId(null);
      setIsPublished(false);
      setShareUrl("");
      setPublicationMessage("Public access has been revoked. Your page is now a private draft.");
    } catch {
      setPublishError("We couldn’t reach Momentia. The current published page may still be accessible.");
    } finally {
      setIsPublishing(false);
    }
  }

  async function copyPublishedUrl() {
    try {
      await navigator.clipboard.writeText(shareUrl);
      setShareMessage("Link copied.");
    } catch {
      setShareMessage("Copy isn’t available here. Select and copy the link above.");
    }
  }

  async function saveDraft() {
    if (isSavingRef.current || conflictRef.current) {
      return;
    }

    if (timerRef.current) {
      clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    if (!titleRef.current.trim()) {
      setSaveState("error");
      setSaveError("Add a page title before saving.");
      return;
    }

    isSavingRef.current = true;
    const submittedVersion = editVersionRef.current;
    setSaveState("saving");
    setSaveError("");

    try {
      const response = await fetch(`/api/websites/${encodeURIComponent(initialDraft.websiteId)}`, {
        method: "PATCH",
        headers: { "content-type": "application/json" },
        body: JSON.stringify({
          expectedRevision: revisionRef.current,
          title: titleRef.current,
          content: contentRef.current,
        }),
      });
      const result = await response.json();

      if (response.status === 409 && result.error?.code === "REVISION_CONFLICT") {
        conflictRef.current = true;
        setSaveState("conflict");
        setSaveError(result.error.message);
        return;
      }

      if (!response.ok) {
        setSaveState("error");
        setSaveError(result.error?.message || "We couldn’t save your changes. Please try again.");
        return;
      }

      revisionRef.current = result.data.revision;
      setRevision(result.data.revision);

      if (editVersionRef.current === submittedVersion) {
        setSaveState("saved");
      } else {
        setSaveState("unsaved");
        queueSave();
      }
    } catch {
      setSaveState("error");
      setSaveError("We couldn’t reach Momentia. Your edits are still on this device.");
    } finally {
      isSavingRef.current = false;
    }
  }

  function updateSection(sectionId, update) {
    updateContent((current) => ({
      ...current,
      sections: current.sections.map((section) =>
        section.id === sectionId ? update(section) : section,
      ),
    }));
  }

  function moveSection(sectionId, direction) {
    updateContent((current) => {
      const from = current.sections.findIndex((section) => section.id === sectionId);
      const to = from + direction;
      if (
        from < 1 ||
        from >= current.sections.length - 1 ||
        to < 1 ||
        to >= current.sections.length - 1
      ) {
        return current;
      }

      return { ...current, sections: moveItem(current.sections, from, to) };
    });
  }

  const selectedSection = content.sections.find((section) => section.id === selectedSectionId);
  const allowedSectionTypes = new Set(initialDraft.allowedSectionTypes);
  const selectedDefinition =
    selectedSection && allowedSectionTypes.has(selectedSection.type)
      ? sectionRegistry[selectedSection.type]
      : null;

  function reloadServerVersion() {
    if (window.confirm("Reload the saved version? Your unsaved local edits will be discarded.")) {
      window.location.reload();
    }
  }

  return (
    <main className="editor-page">
      <header className="editor-toolbar">
        <Link className="editor-back-link" href="/dashboard">
          <span aria-hidden="true">←</span> Dashboard
        </Link>
        <label className="editor-title-control">
          <span className="visually-hidden">Page title</span>
          <input
            maxLength={120}
            onChange={(event) => updateTitle(event.target.value)}
            required
            value={title}
          />
        </label>
        <div className="editor-save-controls">
          <p className={`editor-save-status editor-save-${saveState}`} role="status">
            <span aria-hidden="true">{saveState === "saved" ? "✓" : "•"}</span>
            {SAVE_MESSAGES[saveState]}
          </p>
          <button
            className="editor-save-button"
            disabled={
              saveState === "saving" ||
              saveState === "conflict" ||
              saveState === "saved"
            }
            onClick={() => void saveDraft()}
            type="button"
          >
            Save now
          </button>
          <button
            className="editor-publish-button"
            disabled={saveState !== "saved" || isPublishing}
            onClick={openPublishDialog}
            type="button"
          >
            {isPublished ? "Republish" : "Publish"}
          </button>
        </div>
      </header>

      {isPublished && shareUrl && (
        <div className="editor-published-bar">
          <div className="editor-published-url">
            <p>
              Published · {visibility.charAt(0).toUpperCase() + visibility.slice(1)}
              {visibility === "private" && " · Only you can view this page"}
            </p>
            <a href={shareUrl} rel="noreferrer" target="_blank">{shareUrl}</a>
          </div>
          <div className="editor-published-actions">
            {visibility !== "private" && (
              <button onClick={() => void copyPublishedUrl()} type="button">
                Copy link
              </button>
            )}
            <a href={shareUrl} rel="noreferrer" target="_blank">View page ↗</a>
            {visibility !== "private" && (
              <details className="editor-qr-details">
                <summary>QR code</summary>
                <div
                  aria-label={`QR code for ${shareUrl}`}
                  className="editor-qr-code"
                  role="img"
                >
                  <QRCodeSVG aria-hidden="true" includeMargin size={148} value={shareUrl} />
                </div>
              </details>
            )}
            <button
              className="editor-unpublish-button"
              disabled={isPublishing}
              onClick={() => void unpublishPage()}
              type="button"
            >
              Unpublish
            </button>
          </div>
          {shareMessage && <p className="editor-share-message" role="status">{shareMessage}</p>}
        </div>
      )}
      {publicationMessage && (
        <p className="editor-publication-message" role="status">{publicationMessage}</p>
      )}
      {publishError && !showPublishDialog && (
        <p className="editor-publication-error" role="alert">{publishError}</p>
      )}

      <nav className="editor-mobile-nav" aria-label="Editor panels">
        {[
          ["sections", "Sections"],
          ["preview", "Preview"],
          ["edit", "Edit"],
        ].map(([view, label]) => (
          <button
            aria-pressed={mobileView === view}
            key={view}
            onClick={() => setMobileView(view)}
            type="button"
          >
            {label}
          </button>
        ))}
      </nav>

      <div className={`editor-layout editor-mobile-${mobileView}`} data-mobile-view={mobileView}>
        <aside className="editor-sidebar" aria-label="Page sections">
          <div className="editor-panel-heading">
            <span className="eyebrow"><span /> BUILD YOUR PAGE</span>
            <h2>Sections</h2>
          </div>
          <ol className="editor-section-list">
            {content.sections.map((section, index) => {
              const definition = allowedSectionTypes.has(section.type)
                ? sectionRegistry[section.type]
                : null;
              const isSelected = section.id === selectedSectionId;
              const isPinned = index === 0 || index === content.sections.length - 1;

              return (
                <li className={isSelected ? "is-selected" : ""} key={section.id}>
                  <button
                    aria-current={isSelected ? "step" : undefined}
                    className="editor-section-select"
                    onClick={() => {
                      setSelectedSectionId(section.id);
                      setMobileView("edit");
                    }}
                    type="button"
                  >
                    <span className="editor-section-number">{String(index + 1).padStart(2, "0")}</span>
                    <span>{definition?.label || "Unsupported section"}</span>
                  </button>
                  <div className="editor-section-actions">
                    <button
                      aria-label={`Move ${definition?.label || "section"} up`}
                      disabled={isPinned || index <= 1}
                      onClick={() => moveSection(section.id, -1)}
                      type="button"
                    >
                      ↑
                    </button>
                    <button
                      aria-label={`Move ${definition?.label || "section"} down`}
                      disabled={isPinned || index >= content.sections.length - 2}
                      onClick={() => moveSection(section.id, 1)}
                      type="button"
                    >
                      ↓
                    </button>
                    {definition?.required ? (
                      <span className="editor-required">Required</span>
                    ) : (
                      <button
                        aria-label={`${section.enabled ? "Disable" : "Enable"} ${definition?.label || "section"}`}
                        aria-pressed={section.enabled}
                        className="editor-section-toggle"
                        onClick={() =>
                          updateSection(section.id, (current) => ({
                            ...current,
                            enabled: !current.enabled,
                          }))
                        }
                        type="button"
                      >
                        {section.enabled ? "On" : "Off"}
                      </button>
                    )}
                  </div>
                </li>
              );
            })}
          </ol>
          <p className="editor-sidebar-hint">The greeting and sign-off stay in place.</p>
        </aside>

        <section className="editor-preview-panel" aria-label="Live page preview">
          <div className="editor-preview-toolbar">
            <h2>Live preview</h2>
            <div className="editor-preview-size" role="group" aria-label="Preview width">
              <button
                aria-pressed={previewSize === "desktop"}
                onClick={() => setPreviewSize("desktop")}
                type="button"
              >
                Desktop
              </button>
              <button
                aria-pressed={previewSize === "mobile"}
                onClick={() => setPreviewSize("mobile")}
                type="button"
              >
                Mobile
              </button>
            </div>
          </div>
          <div className="editor-canvas">
            <div className={`editor-preview-frame editor-preview-${previewSize}`}>
              <BirthdayPageRenderer content={content} title={title} />
            </div>
          </div>
        </section>

        <aside className="editor-properties" aria-label="Design properties">
          <div className="editor-panel-heading">
            <span className="eyebrow"><span /> MAKE IT YOURS</span>
            <h2>{selectedDefinition?.label || "Section settings"}</h2>
          </div>
          {selectedSection && selectedDefinition ? (
            <div className="editor-field-list">
              {selectedDefinition.fields.map((field) => {
                const value = selectedSection.config[field.key];
                const fieldId = `editor-${selectedSection.id}-${field.key}`;
                return (
                  <label className="editor-field" htmlFor={fieldId} key={field.key}>
                    <span>{field.label}</span>
                    {field.multiline ? (
                      <textarea
                        id={fieldId}
                        maxLength={field.maxLength}
                        onChange={(event) =>
                          updateSection(selectedSection.id, (section) => ({
                            ...section,
                            config: { ...section.config, [field.key]: event.target.value },
                          }))
                        }
                        rows={field.key === "body" ? 6 : 4}
                        value={value}
                      />
                    ) : (
                      <input
                        id={fieldId}
                        maxLength={field.maxLength}
                        onChange={(event) =>
                          updateSection(selectedSection.id, (section) => ({
                            ...section,
                            config: { ...section.config, [field.key]: event.target.value },
                          }))
                        }
                        value={value}
                      />
                    )}
                    <small>{value.length}/{field.maxLength}</small>
                  </label>
                );
              })}

              {selectedDefinition.memories && (
                <div className="editor-memory-list">
                  <h3>Memory notes</h3>
                  {selectedSection.config.memories.map((memory, index) => (
                    <fieldset className="editor-memory" key={memory.id}>
                      <legend>Memory {index + 1}</legend>
                      <label>
                        <span>Memory title</span>
                        <input
                          maxLength={80}
                          onChange={(event) =>
                            updateSection(selectedSection.id, (section) => ({
                              ...section,
                              config: {
                                ...section.config,
                                memories: section.config.memories.map((item) =>
                                  item.id === memory.id
                                    ? { ...item, title: event.target.value }
                                    : item,
                                ),
                              },
                            }))
                          }
                          value={memory.title}
                        />
                      </label>
                      <label>
                        <span>What do you remember?</span>
                        <textarea
                          maxLength={500}
                          onChange={(event) =>
                            updateSection(selectedSection.id, (section) => ({
                              ...section,
                              config: {
                                ...section.config,
                                memories: section.config.memories.map((item) =>
                                  item.id === memory.id
                                    ? { ...item, body: event.target.value }
                                    : item,
                                ),
                              },
                            }))
                          }
                          rows={3}
                          value={memory.body}
                        />
                      </label>
                      <button
                        className="editor-remove-memory"
                        onClick={() =>
                          updateSection(selectedSection.id, (section) => ({
                            ...section,
                            config: {
                              ...section.config,
                              memories: section.config.memories.filter(
                                (item) => item.id !== memory.id,
                              ),
                            },
                          }))
                        }
                        type="button"
                      >
                        Remove memory
                      </button>
                    </fieldset>
                  ))}
                  <button
                    className="editor-add-memory"
                    disabled={selectedSection.config.memories.length >= 12}
                    onClick={() =>
                      updateSection(selectedSection.id, (section) => ({
                        ...section,
                        config: {
                          ...section.config,
                          memories: [
                            ...section.config.memories,
                            { id: `memory-${crypto.randomUUID()}`, title: "", body: "" },
                          ],
                        },
                      }))
                    }
                    type="button"
                  >
                    Add a memory
                  </button>
                </div>
              )}
            </div>
          ) : (
            <p className="editor-unsupported">
              This section is not supported by the current editor. Your saved content is preserved.
            </p>
          )}

          <div className="editor-theme-control">
            <label htmlFor="editor-theme">Page theme</label>
            <select
              id="editor-theme"
              onChange={(event) =>
                updateContent((current) => ({
                  ...current,
                  theme: { preset: event.target.value },
                }))
              }
              value={content.theme.preset}
            >
              {themePresets.map((theme) => (
                <option key={theme.id} value={theme.id}>{theme.label}</option>
              ))}
            </select>
          </div>

          {saveError && <p className="editor-save-error" role="alert">{saveError}</p>}
          {saveState === "conflict" && (
            <button className="editor-reload-button" onClick={reloadServerVersion} type="button">
              Reload saved version
            </button>
          )}
          <p className="editor-revision">Revision {revision}</p>
        </aside>
      </div>

      {showPublishDialog && (
        <div className="editor-dialog-backdrop">
          <section
            aria-labelledby="publish-dialog-title"
            aria-modal="true"
            className="editor-publish-dialog"
            role="dialog"
          >
            <button
              aria-label="Close publish settings"
              className="editor-dialog-close"
              disabled={isPublishing}
              onClick={() => setShowPublishDialog(false)}
              type="button"
            >
              ×
            </button>
            <span className="eyebrow"><span /> READY TO SHARE</span>
            <h2 id="publish-dialog-title">
              {isPublished ? "Republish your page" : "Publish your page"}
            </h2>
            <p className="editor-dialog-intro">
              Publishing creates a new, saved version. Your latest editor changes must be saved first.
            </p>
            <form className="editor-publish-form" onSubmit={publishPage}>
              <label className="editor-publish-slug">
                <span>Page address</span>
                <span className="editor-slug-input">
                  <span>/p/</span>
                  <input
                    autoCapitalize="none"
                    autoComplete="off"
                    maxLength={60}
                    minLength={3}
                    onChange={(event) => {
                      slugManuallyEditedRef.current = true;
                      setSlug(event.target.value);
                    }}
                    pattern="[a-z0-9]+(-[a-z0-9]+)*"
                    value={slug}
                  />
                </span>
                <small>Use 3–60 lowercase letters, numbers, and hyphens.</small>
              </label>

              <fieldset className="editor-visibility-options">
                <legend>Who can view this page?</legend>
                {[
                  ["public", "Public", "Anyone can visit. The page may be discoverable."],
                  ["unlisted", "Unlisted", "Anyone with the link can visit. This is not private."],
                  ["private", "Private", "Only you can view it while signed in."],
                ].map(([value, label, description]) => (
                  <label className="editor-visibility-choice" key={value}>
                    <input
                      checked={visibility === value}
                      name="visibility"
                      onChange={() => setVisibility(value)}
                      type="radio"
                      value={value}
                    />
                    <span>
                      <strong>{label}</strong>
                      <small>{description}</small>
                    </span>
                  </label>
                ))}
              </fieldset>

              {publishError && <p className="editor-publication-error" role="alert">{publishError}</p>}
              <button
                className="editor-publish-confirm"
                disabled={saveState !== "saved" || isPublishing}
                type="submit"
              >
                {isPublishing
                  ? "Publishing…"
                  : isPublished
                    ? "Publish a new version"
                    : "Publish page"}
              </button>
            </form>
          </section>
        </div>
      )}
    </main>
  );
}
