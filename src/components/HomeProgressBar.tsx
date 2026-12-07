"use client";

import Link from "next/link";
import { Bookmark } from "lucide-react";
import { useLearning } from "./LearningProvider";

export function HomeProgressBar({ totalPages }: { totalPages: number }) {
  const { completedSlugs, bookmarks } = useLearning();
  const pct = totalPages > 0 ? Math.round((completedSlugs.length / totalPages) * 100) : 0;

  return (
    <div className="p-4 rounded-md bg-[#0a0a0a]">
      <div className="flex items-baseline justify-between text-xs mb-2">
        <span className="font-medium text-white">Progress</span>
        <span className="font-mono text-purple-300">
          {completedSlugs.length} / {totalPages} ({pct}%)
        </span>
      </div>
      <div className="h-1.5 bg-neutral-900 rounded-sm overflow-hidden">
        <div
          className="h-full bg-purple-500 transition-all duration-300"
          style={{ width: `${Math.max(pct, completedSlugs.length > 0 ? 1.5 : 0)}%` }}
        />
      </div>
      {bookmarks.length > 0 && (
        <div className="mt-3 flex items-center gap-2 flex-wrap text-xs text-neutral-400">
          <Bookmark className="w-3.5 h-3.5 text-purple-400" />
          <span>Saved:</span>
          {bookmarks.slice(0, 5).map((slug) => (
            <Link
              key={slug}
              href={`/docs/${slug}`}
              className="text-purple-300 hover:text-white underline underline-offset-2 font-mono text-[11px]"
            >
              {slug}
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}
