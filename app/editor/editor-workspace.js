"use client";

import Link from "next/link";
import { useEffect, useRef, useState } from "react";
import BirthdayPageRenderer from "../birthday-page-renderer.js";
import { sectionRegistry, themePresets } from "../../lib/editor-schema.js";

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
  const titleRef = useRef(title);
  const contentRef = useRef(content);
  const revisionRef = useRef(revision);
  const editVersionRef = useRef(0);
  const timerRef = useRef(null);
  const isSavingRef = useRef(false);
  const conflictRef = useRef(false);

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
    markChanged();
  }

  function updateContent(update) {
    const updatedContent = update(contentRef.current);
    contentRef.current = updatedContent;
    setContent(updatedContent);
    markChanged();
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
        </div>
      </header>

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
    </main>
  );
}
