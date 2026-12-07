"use client";

import React, { createContext, useContext, useEffect, useState } from "react";

interface LearningContextValue {
  completedSlugs: string[];
  toggleCompleted: (slug: string) => void;
  markCompleted: (slug: string) => void;
  bookmarks: string[];
  toggleBookmark: (slug: string) => void;
  theme: "light" | "dark";
  toggleTheme: () => void;
  searchOpen: boolean;
  setSearchOpen: (open: boolean) => void;
  playgroundOpen: boolean;
  setPlaygroundOpen: (open: boolean) => void;
  playgroundCode: string;
  openPlaygroundWithCode: (code: string) => void;
}

const LearningContext = createContext<LearningContextValue | null>(null);

const DEFAULT_CODE = `# Welcome to Pythonify Interactive Playground!
# Edit and run Python 3 code right in your browser.

def greet(name: str) -> str:
    return f"Hello, {name}! Welcome to Python 3.15."

for lang in ["Python", "TypeScript", "Next.js"]:
    print(greet(lang))
`;

export function stripReplPrompts(raw: string): string {
  const lines = raw.split("\n");
  const hasPrompts = lines.some((l) => l.startsWith(">>> ") || l === ">>>");
  if (!hasPrompts) return raw.trim();

  const out: string[] = [];
  for (const line of lines) {
    if (line.startsWith(">>> ")) {
      out.push(line.slice(4));
    } else if (line.startsWith("... ")) {
      out.push(line.slice(4));
    } else if (line === ">>>" || line === "...") {
      out.push("");
    }
  }
  return out.join("\n").trim();
}

export function LearningProvider({ children }: { children: React.ReactNode }) {
  const [completedSlugs, setCompletedSlugs] = useState<string[]>([]);
  const [bookmarks, setBookmarks] = useState<string[]>([]);
  const [theme, setTheme] = useState<"light" | "dark">("dark");
  const [searchOpen, setSearchOpen] = useState(false);
  const [playgroundOpen, setPlaygroundOpen] = useState(false);
  const [playgroundCode, setPlaygroundCode] = useState(DEFAULT_CODE);

  useEffect(() => {
    try {
      const savedCompleted = localStorage.getItem("pythonify_completed");
      if (savedCompleted) setCompletedSlugs(JSON.parse(savedCompleted));

      const savedBookmarks = localStorage.getItem("pythonify_bookmarks");
      if (savedBookmarks) setBookmarks(JSON.parse(savedBookmarks));

      const savedTheme = localStorage.getItem("pythonify_theme") as "light" | "dark" | null;
      const initialTheme = savedTheme || "dark";
      setTheme(initialTheme);
      document.documentElement.classList.toggle("dark", initialTheme === "dark");
    } catch {
      // ignore storage errors
    }
  }, []);

  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if ((e.metaKey || e.ctrlKey) && e.key.toLowerCase() === "k") {
        e.preventDefault();
        setSearchOpen((prev) => !prev);
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, []);

  const toggleCompleted = (slug: string) => {
    setCompletedSlugs((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      try {
        localStorage.setItem("pythonify_completed", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const markCompleted = (slug: string) => {
    setCompletedSlugs((prev) => {
      if (prev.includes(slug)) return prev;
      const next = [...prev, slug];
      try {
        localStorage.setItem("pythonify_completed", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const toggleBookmark = (slug: string) => {
    setBookmarks((prev) => {
      const next = prev.includes(slug) ? prev.filter((s) => s !== slug) : [...prev, slug];
      try {
        localStorage.setItem("pythonify_bookmarks", JSON.stringify(next));
      } catch {}
      return next;
    });
  };

  const toggleTheme = () => {
    setTheme((prev) => {
      const next = prev === "dark" ? "light" : "dark";
      document.documentElement.classList.toggle("dark", next === "dark");
      try {
        localStorage.setItem("pythonify_theme", next);
      } catch {}
      return next;
    });
  };

  const openPlaygroundWithCode = (code: string) => {
    const cleaned = stripReplPrompts(code);
    if (cleaned) {
      setPlaygroundCode(cleaned);
    }
    setPlaygroundOpen(true);
  };

  return (
    <LearningContext.Provider
      value={{
        completedSlugs,
        toggleCompleted,
        markCompleted,
        bookmarks,
        toggleBookmark,
        theme,
        toggleTheme,
        searchOpen,
        setSearchOpen,
        playgroundOpen,
        setPlaygroundOpen,
        playgroundCode,
        openPlaygroundWithCode,
      }}
    >
      {children}
    </LearningContext.Provider>
  );
}

export function useLearning() {
  const ctx = useContext(LearningContext);
  if (!ctx) throw new Error("useLearning must be used inside LearningProvider");
  return ctx;
}
