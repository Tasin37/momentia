"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import TemplateArtwork from "../template-artwork.js";

export default function TemplateMarketplace({ templates }) {
  const [query, setQuery] = useState("");
  const [selectedCategory, setSelectedCategory] = useState("All styles");
  const categories = ["All styles", ...new Set(templates.map((template) => template.category))];
  const visibleTemplates = useMemo(() => {
    const normalizedQuery = query.trim().toLowerCase();
    return templates.filter((template) => {
      const matchesCategory =
        selectedCategory === "All styles" || template.category === selectedCategory;
      const searchableText = `${template.name} ${template.category} ${template.description}`.toLowerCase();
      return matchesCategory && searchableText.includes(normalizedQuery);
    });
  }, [query, selectedCategory, templates]);

  return (
    <>
      <div className="marketplace-controls">
        <label className="marketplace-search">
          <span className="visually-hidden">Search birthday designs</span>
          <input
            onChange={(event) => setQuery(event.target.value)}
            placeholder="Search birthday designs"
            type="search"
            value={query}
          />
        </label>
        <div className="marketplace-filters" aria-label="Filter by style">
          {categories.map((category) => (
            <button
              aria-pressed={selectedCategory === category}
              className="marketplace-filter"
              key={category}
              onClick={() => setSelectedCategory(category)}
              type="button"
            >
              {category}
            </button>
          ))}
        </div>
      </div>
      <p className="marketplace-result-count" aria-live="polite">
        {visibleTemplates.length} {visibleTemplates.length === 1 ? "design" : "designs"}
      </p>
      {visibleTemplates.length > 0 ? (
        <div className="template-grid marketplace-grid">
          {visibleTemplates.map((template, index) => (
            <Link
              className="template-card marketplace-card"
              href={`/templates/${template.slug}`}
              key={template.id}
            >
              <div className="template-preview">
                <TemplateArtwork style={template} />
                <span className="template-number">{String(index + 1).padStart(2, "0")}</span>
              </div>
              <div className="template-meta">
                <div>
                  <span className="template-category">{template.category}</span>
                  <h2>{template.name}</h2>
                </div>
                <span className="template-arrow" aria-hidden="true">↗</span>
              </div>
              <p className="marketplace-card-description">{template.description}</p>
            </Link>
          ))}
        </div>
      ) : (
        <p className="marketplace-empty" role="status">
          No birthday designs match that search. Try another word or style.
        </p>
      )}
    </>
  );
}
