"use client";

import { useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import { FileText, Search, X } from "lucide-react";
import { useLearning } from "./LearningProvider";
import { SECTION_MAP } from "@/lib/sections";

interface SearchResult {
  slug: string;
  title: string;
  section: string;
  description: string;
  matchedHeading?: string;
}

export function SearchModal() {
  const { searchOpen, setSearchOpen } = useLearning();
  const [query, setQuery] = useState("");
  const [results, setResults] = useState<SearchResult[]>([]);
  const [loading, setLoading] = useState(false);
  const [activeIndex, setActiveIndex] = useState(0);
  const inputRef = useRef<HTMLInputElement>(null);
  const router = useRouter();

  useEffect(() => {
    if (searchOpen) {
      setTimeout(() => inputRef.current?.focus(), 20);
    } else {
      setQuery("");
      setActiveIndex(0);
    }
  }, [searchOpen]);

  useEffect(() => {
    if (!searchOpen) return;
    const controller = new AbortController();
    const timer = setTimeout(async () => {
      setLoading(true);
      try {
        const res = await fetch(`/api/search?q=${encodeURIComponent(query)}`, {
          signal: controller.signal,
        });
        const data = await res.json();
        setResults(data.results || []);
        setActiveIndex(0);
      } catch {
        // ignore abort
      } finally {
        setLoading(false);
      }
    }, 120);

    return () => {
      clearTimeout(timer);
      controller.abort();
    };
  }, [query, searchOpen]);

  if (!searchOpen) return null;

  const navigateTo = (slug: string) => {
    setSearchOpen(false);
    router.push(`/docs/${slug}`);
  };

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === "Escape") {
      setSearchOpen(false);
    } else if (e.key === "ArrowDown") {
      e.preventDefault();
      setActiveIndex((i) => Math.min(i + 1, results.length - 1));
    } else if (e.key === "ArrowUp") {
      e.preventDefault();
      setActiveIndex((i) => Math.max(i - 1, 0));
    } else if (e.key === "Enter" && results[activeIndex]) {
      e.preventDefault();
      navigateTo(results[activeIndex].slug);
    }
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-start justify-center pt-16 sm:pt-24 px-4 bg-black/80"
      onClick={() => setSearchOpen(false)}
    >
      <div
        className="w-full max-w-2xl rounded-lg bg-[#0a0a0a] shadow-2xl overflow-hidden"
        onClick={(e) => e.stopPropagation()}
        onKeyDown={handleKeyDown}
      >
        <div className="flex items-center gap-3 px-4 py-3.5 bg-[#111111]">
          <Search className="w-5 h-5 text-purple-400 shrink-0" />
          <input
            ref={inputRef}
            type="text"
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search syntax, modules, or keywords..."
            className="w-full bg-transparent text-white placeholder-neutral-500 focus:outline-none text-sm sm:text-base"
          />
          {query && (
            <button
              type="button"
              onClick={() => setQuery("")}
              className="text-xs text-purple-400 hover:text-purple-300"
            >
              Clear
            </button>
          )}
          <button
            type="button"
            onClick={() => setSearchOpen(false)}
            className="p-1 rounded-md text-neutral-400 hover:text-white"
          >
            <X className="w-4 h-4" />
          </button>
        </div>

        <div className="max-h-[60vh] overflow-y-auto py-1">
          {loading && results.length === 0 && (
            <div className="p-8 text-center text-sm text-neutral-400">Searching 591 documentation pages...</div>
          )}
          {!loading && results.length === 0 && (
            <div className="p-8 text-center text-sm text-neutral-400">
              No matching documentation pages found for &ldquo;{query}&rdquo;.
            </div>
          )}
          {results.map((item, idx) => {
            const sec = SECTION_MAP[item.section];
            const isActive = idx === activeIndex;
            return (
              <button
                key={item.slug}
                type="button"
                onClick={() => navigateTo(item.slug)}
                onMouseEnter={() => setActiveIndex(idx)}
                className={`w-full text-left px-4 py-3 flex items-start gap-3 transition-colors ${
                  isActive
                    ? "bg-purple-950/50"
                    : "hover:bg-neutral-900/70"
                }`}
              >
                <FileText className="w-4 h-4 mt-1 text-purple-400 shrink-0" />
                <div className="min-w-0 flex-1">
                  <div className="flex items-center gap-2 flex-wrap">
                    <span className="font-medium text-sm text-white truncate">
                      {item.title}
                    </span>
                    <span className="text-[11px] px-1.5 py-0.5 rounded bg-neutral-900 text-purple-300">
                      {sec?.shortLabel || item.section}
                    </span>
                  </div>
                  {item.matchedHeading && (
                    <div className="text-xs text-purple-400 mt-0.5">
                      Section: {item.matchedHeading}
                    </div>
                  )}
                  {item.description && (
                    <p className="text-xs text-neutral-400 line-clamp-1 mt-0.5">
                      {item.description}
                    </p>
                  )}
                </div>
              </button>
            );
          })}
        </div>

        <div className="px-4 py-2.5 bg-black flex items-center justify-between text-[11px] text-neutral-400">
          <span>↑↓ navigate · Enter open · Esc close</span>
          <span className="text-purple-400">397 pages</span>
        </div>
      </div>
    </div>
  );
}
