"use client";

import Link from "next/link";
import { useMemo, useState } from "react";
import { CheckCircle2, ChevronDown, ChevronRight, Filter } from "lucide-react";
import { SECTIONS, type DocIndexEntry } from "@/lib/sections";
import { useLearning } from "./LearningProvider";

interface SidebarNavProps {
  currentSlug: string;
  currentSection: string;
  pagesBySection: Record<string, Array<Pick<DocIndexEntry, "slug" | "title" | "section">>>;
  onNavigate?: () => void;
}

export function SidebarNav({
  currentSlug,
  currentSection,
  pagesBySection,
  onNavigate,
}: SidebarNavProps) {
  const { completedSlugs } = useLearning();
  const [filterText, setFilterText] = useState("");
  const [expandedSections, setExpandedSections] = useState<Record<string, boolean>>({
    [currentSection]: true,
    tutorial: currentSection === "tutorial",
    reference: currentSection === "reference",
  });

  const toggleSection = (id: string) => {
    setExpandedSections((prev) => ({ ...prev, [id]: !prev[id] }));
  };

  const filteredBySection = useMemo(() => {
    const q = filterText.trim().toLowerCase();
    if (!q) return pagesBySection;
    const out: Record<string, Array<Pick<DocIndexEntry, "slug" | "title" | "section">>> = {};
    for (const [sec, list] of Object.entries(pagesBySection)) {
      const matched = list.filter(
        (p) => p.title.toLowerCase().includes(q) || p.slug.toLowerCase().includes(q)
      );
      if (matched.length > 0) out[sec] = matched;
    }
    return out;
  }, [filterText, pagesBySection]);

  return (
    <div className="flex flex-col h-full bg-[#050505]">
      <div className="p-3">
        <div className="relative">
          <Filter className="w-3.5 h-3.5 text-purple-400 absolute left-2.5 top-1/2 -translate-y-1/2" />
          <input
            type="text"
            value={filterText}
            onChange={(e) => setFilterText(e.target.value)}
            placeholder="Filter sidebar..."
            className="w-full pl-8 pr-2.5 py-1.5 text-xs rounded-md bg-[#0f0f0f] text-white placeholder-neutral-500 focus:outline-none focus:ring-1 focus:ring-purple-500"
          />
        </div>
      </div>

      <nav className="flex-1 overflow-y-auto px-2 pb-4 space-y-1">
        {SECTIONS.map((sec) => {
          const pages = filteredBySection[sec.id] || [];
          if (filterText && pages.length === 0) return null;
          const isOpen = filterText ? true : !!expandedSections[sec.id];
          const completedCount = (pagesBySection[sec.id] || []).filter((p) =>
            completedSlugs.includes(p.slug)
          ).length;

          return (
            <div key={sec.id} className="rounded-md">
              <button
                type="button"
                onClick={() => toggleSection(sec.id)}
                className={`w-full flex items-center justify-between px-2.5 py-2 rounded-md text-left text-xs font-semibold transition-colors ${
                  currentSection === sec.id
                    ? "bg-purple-950/50 text-purple-300"
                    : "text-neutral-200 hover:bg-neutral-900"
                }`}
              >
                <span className="flex items-center gap-1.5 truncate">
                  {isOpen ? (
                    <ChevronDown className="w-3.5 h-3.5 shrink-0 text-purple-400" />
                  ) : (
                    <ChevronRight className="w-3.5 h-3.5 shrink-0 text-neutral-500" />
                  )}
                  <span className="truncate">{sec.shortLabel}</span>
                </span>
                <span className="text-[10px] font-mono text-purple-400 shrink-0 ml-1">
                  {completedCount > 0 ? `${completedCount}/` : ""}
                  {(pagesBySection[sec.id] || []).length}
                </span>
              </button>

              {isOpen && pages.length > 0 && (
                <ul className="mt-1 ml-3 pl-2 space-y-0.5">
                  {pages.map((p) => {
                    const active = p.slug === currentSlug;
                    const done = completedSlugs.includes(p.slug);
                    return (
                      <li key={p.slug}>
                        <Link
                          href={`/docs/${p.slug}`}
                          onClick={onNavigate}
                          className={`flex items-center justify-between gap-1.5 px-2 py-1.5 rounded-md text-xs transition-colors ${
                            active
                              ? "bg-purple-600 text-white font-medium"
                              : "text-neutral-400 hover:text-white hover:bg-neutral-900"
                          }`}
                        >
                          <span className="truncate">{p.title}</span>
                          {done && (
                            <CheckCircle2
                              className={`w-3.5 h-3.5 shrink-0 ${
                                active ? "text-white" : "text-purple-400"
                              }`}
                            />
                          )}
                        </Link>
                      </li>
                    );
                  })}
                </ul>
              )}
            </div>
          );
        })}
      </nav>
    </div>
  );
}
