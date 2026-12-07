"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { Menu, Play, Search, X } from "lucide-react";
import { useState } from "react";
import { useLearning } from "./LearningProvider";

export function Header({
  onToggleMobileSidebar,
  showSidebarToggle = false,
}: {
  onToggleMobileSidebar?: () => void;
  showSidebarToggle?: boolean;
}) {
  const pathname = usePathname();
  const { setSearchOpen, setPlaygroundOpen, completedSlugs } = useLearning();
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const navItems = [
    { href: "/", label: "Overview" },
    { href: "/docs/tutorial/index", label: "Tutorial" },
    { href: "/syntax", label: "Syntax" },
    { href: "/docs/library/index", label: "Standard Library" },
    { href: "/docs/reference/index", label: "Reference" },
  ];

  return (
    <header className="sticky top-0 z-40 bg-black">
      <div className="max-w-[1520px] mx-auto px-4 sm:px-6 h-14 flex items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          {showSidebarToggle && (
            <button
              type="button"
              onClick={onToggleMobileSidebar}
              className="lg:hidden p-1.5 -ml-1.5 rounded-md text-neutral-300 hover:text-white hover:bg-neutral-900"
              aria-label="Toggle documentation sidebar"
            >
              <Menu className="w-5 h-5" />
            </button>
          )}

          <Link href="/" className="flex items-center gap-2.5 shrink-0">
            <span className="w-7 h-7 rounded-md bg-purple-600 text-white font-mono text-xs font-semibold flex items-center justify-center tracking-tighter">
              py
            </span>
            <span className="font-semibold text-[15px] tracking-tight text-white">
              Pythonify
            </span>
            <span className="hidden sm:inline font-mono text-xs text-purple-400">
              3.15
            </span>
          </Link>

          <nav className="hidden md:flex items-center gap-1 ml-6">
            {navItems.map((item) => {
              const active =
                item.href === "/"
                  ? pathname === "/"
                  : pathname.startsWith(item.href.replace(/\/index$/, ""));
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={`px-2.5 py-1.5 rounded-md text-[13px] font-medium transition-colors ${
                    active
                      ? "text-purple-400 bg-neutral-900"
                      : "text-neutral-300 hover:text-white hover:bg-neutral-900/70"
                  }`}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={() => setSearchOpen(true)}
            className="flex items-center gap-2 px-2.5 py-1.5 rounded-md bg-[#0a0a0a] text-neutral-300 hover:text-white hover:bg-neutral-900 text-xs transition-colors"
          >
            <Search className="w-3.5 h-3.5 text-purple-400" />
            <span className="hidden sm:inline">Search docs</span>
            <kbd className="hidden lg:inline-block font-mono text-[10px] px-1 py-0.5 rounded bg-black text-purple-300">
              ⌘K
            </kbd>
          </button>

          <button
            type="button"
            onClick={() => setPlaygroundOpen(true)}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-md bg-purple-600 hover:bg-purple-500 text-white text-xs font-medium transition-colors"
          >
            <Play className="w-3 h-3 fill-current" />
            <span className="hidden sm:inline">Playground</span>
          </button>

          {completedSlugs.length > 0 && (
            <span
              className="hidden xl:inline-block font-mono text-[11px] text-purple-300 px-2"
              title="Completed documentation pages"
            >
              {completedSlugs.length} read
            </span>
          )}

          <button
            type="button"
            onClick={() => setMobileMenuOpen((v) => !v)}
            className="md:hidden p-1.5 rounded-md text-neutral-300 hover:text-white hover:bg-neutral-900"
            aria-label="Toggle menu"
          >
            {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
          </button>
        </div>
      </div>

      {mobileMenuOpen && (
        <div className="md:hidden bg-[#0a0a0a] px-4 py-2 flex flex-wrap gap-1.5">
          {navItems.map((item) => (
            <Link
              key={item.href}
              href={item.href}
              onClick={() => setMobileMenuOpen(false)}
              className="px-2.5 py-1.5 rounded-md text-xs font-medium text-neutral-200 hover:text-purple-400 hover:bg-neutral-900"
            >
              {item.label}
            </Link>
          ))}
        </div>
      )}
    </header>
  );
}
