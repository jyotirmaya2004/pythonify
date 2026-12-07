"use client";

import Link from "next/link";
import { useState } from "react";
import {
  ArrowLeft,
  ArrowRight,
  Bookmark,
  CheckCircle2,
  ChevronRight,
  Circle,
  X,
} from "lucide-react";
import type { ParsedDocPage } from "@/lib/docs";
import type { DocIndexEntry } from "@/lib/sections";
import { SECTION_MAP } from "@/lib/sections";
import { DocContent } from "./DocContent";
import { Header } from "./Header";
import { useLearning } from "./LearningProvider";
import { SidebarNav } from "./SidebarNav";

interface DocShellProps {
  page: ParsedDocPage;
  pagesBySection: Record<string, Array<Pick<DocIndexEntry, "slug" | "title" | "section">>>;
}

export function DocShell({ page, pagesBySection }: DocShellProps) {
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const { completedSlugs, toggleCompleted, bookmarks, toggleBookmark } = useLearning();

  const isCompleted = completedSlugs.includes(page.slug);
  const isBookmarked = bookmarks.includes(page.slug);
  const sectionMeta = SECTION_MAP[page.section];

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <Header
        showSidebarToggle
        onToggleMobileSidebar={() => setMobileSidebarOpen((v) => !v)}
      />

      {/* Mobile Sidebar Drawer */}
      {mobileSidebarOpen && (
        <div className="fixed inset-0 z-50 lg:hidden flex">
          <div
            className="fixed inset-0 bg-black/80"
            onClick={() => setMobileSidebarOpen(false)}
          />
          <div className="relative w-72 max-w-[85vw] h-full bg-black flex flex-col z-10">
            <div className="flex items-center justify-between px-4 h-12 bg-[#0a0a0a]">
              <span className="font-semibold text-sm text-purple-300">Documentation</span>
              <button
                type="button"
                onClick={() => setMobileSidebarOpen(false)}
                className="p-1 rounded-md text-neutral-400 hover:text-white hover:bg-neutral-900"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            <div className="flex-1 overflow-hidden">
              <SidebarNav
                currentSlug={page.slug}
                currentSection={page.section}
                pagesBySection={pagesBySection}
                onNavigate={() => setMobileSidebarOpen(false)}
              />
            </div>
          </div>
        </div>
      )}

      <div className="max-w-[1520px] w-full mx-auto flex-1 flex">
        {/* Desktop Left Sidebar */}
        <aside className="hidden lg:block w-72 shrink-0 bg-[#050505] sticky top-14 h-[calc(100vh-3.5rem)] overflow-hidden">
          <SidebarNav
            currentSlug={page.slug}
            currentSection={page.section}
            pagesBySection={pagesBySection}
          />
        </aside>

        {/* Main Content Area */}
        <main className="flex-1 min-w-0 px-4 sm:px-8 lg:px-12 py-8">
          <div className="max-w-4xl mx-auto">
            {/* Top Bar: Breadcrumbs & Progress Actions */}
            <div className="flex flex-wrap items-center justify-between gap-3 mb-8">
              <nav className="flex items-center flex-wrap gap-1.5 text-xs text-neutral-400">
                <Link href="/docs/tutorial/index" className="hover:text-purple-400">
                  Docs
                </Link>
                {sectionMeta && (
                  <>
                    <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
                    <Link
                      href={`/docs/${sectionMeta.entrySlug}`}
                      className="text-purple-300 hover:text-purple-200"
                    >
                      {sectionMeta.shortLabel}
                    </Link>
                  </>
                )}
                <ChevronRight className="w-3.5 h-3.5 text-neutral-600" />
                <span className="text-neutral-300 truncate max-w-[240px]">{page.title}</span>
              </nav>

              <div className="flex items-center gap-2">
                <button
                  type="button"
                  onClick={() => toggleBookmark(page.slug)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    isBookmarked
                      ? "bg-purple-600/20 text-purple-300"
                      : "bg-[#0a0a0a] text-neutral-300 hover:text-white hover:bg-neutral-900"
                  }`}
                >
                  <Bookmark className={`w-3.5 h-3.5 ${isBookmarked ? "fill-current" : ""}`} />
                  <span>{isBookmarked ? "Bookmarked" : "Bookmark"}</span>
                </button>

                <button
                  type="button"
                  onClick={() => toggleCompleted(page.slug)}
                  className={`flex items-center gap-1.5 px-2.5 py-1 rounded-md text-xs font-medium transition-colors ${
                    isCompleted
                      ? "bg-purple-600 text-white"
                      : "bg-[#0a0a0a] text-neutral-300 hover:text-white hover:bg-neutral-900"
                  }`}
                >
                  {isCompleted ? (
                    <CheckCircle2 className="w-3.5 h-3.5" />
                  ) : (
                    <Circle className="w-3.5 h-3.5" />
                  )}
                  <span>{isCompleted ? "Completed" : "Mark Complete"}</span>
                </button>
              </div>
            </div>

            {/* Rendered Sphinx HTML Content */}
            <article>
              <DocContent html={page.html} />
            </article>

            {/* Previous / Next Footer Navigation */}
            {(page.prev || page.next) && (
              <div className="mt-12 grid grid-cols-1 sm:grid-cols-2 gap-4">
                {page.prev ? (
                  <Link
                    href={page.prev.href}
                    className="group p-4 rounded-md bg-[#0a0a0a] hover:bg-neutral-900 transition-colors"
                  >
                    <div className="flex items-center gap-1.5 text-xs text-purple-400 mb-1">
                      <ArrowLeft className="w-3.5 h-3.5" />
                      <span>Previous</span>
                    </div>
                    <div className="font-medium text-sm text-white truncate">
                      {page.prev.title}
                    </div>
                  </Link>
                ) : (
                  <div />
                )}

                {page.next && (
                  <Link
                    href={page.next.href}
                    className="group p-4 rounded-md bg-[#0a0a0a] hover:bg-neutral-900 transition-colors text-right"
                  >
                    <div className="flex items-center justify-end gap-1.5 text-xs text-purple-400 mb-1">
                      <span>Next</span>
                      <ArrowRight className="w-3.5 h-3.5" />
                    </div>
                    <div className="font-medium text-sm text-white truncate">
                      {page.next.title}
                    </div>
                  </Link>
                )}
              </div>
            )}
          </div>
        </main>

        {/* Right "On This Page" Table of Contents */}
        {page.toc.length > 0 && (
          <aside className="hidden xl:block w-64 shrink-0 bg-[#050505] sticky top-14 h-[calc(100vh-3.5rem)] overflow-y-auto p-5">
            <h3 className="text-xs font-semibold uppercase tracking-wider text-purple-400 mb-3">
              On this page
            </h3>
            <ul className="space-y-1.5 text-xs">
              {page.toc.slice(0, 45).map((item, idx) => (
                <li
                  key={`${item.id}-${idx}`}
                  style={{ paddingLeft: `${(item.level - 2) * 12}px` }}
                >
                  <a
                    href={`#${item.id}`}
                    className="block py-0.5 text-neutral-400 hover:text-purple-300 transition-colors truncate"
                  >
                    {item.text}
                  </a>
                </li>
              ))}
            </ul>
          </aside>
        )}
      </div>
    </div>
  );
}
