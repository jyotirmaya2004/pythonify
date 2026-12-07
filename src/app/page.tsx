import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Header } from "@/components/Header";
import { HomeProgressBar } from "@/components/HomeProgressBar";
import { LottieVector } from "@/components/LottieVector";
import { getDocsIndex, getPagesBySection } from "@/lib/docs";
import { SECTIONS } from "@/lib/sections";
import { SYNTAX_CATEGORIES } from "@/lib/syntax-map";

export default function HomePage() {
  const index = getDocsIndex();
  const bySection = getPagesBySection();
  const tutorialPages = (bySection["tutorial"] || []).slice(0, 7);
  const syntaxHighlights = SYNTAX_CATEGORIES.flatMap((c) => c.items).slice(0, 6);

  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <Header />

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14 space-y-14">
        {/* Asymmetric Editorial Hero */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-10 items-start">
          <div className="lg:col-span-7">
            <div className="flex items-center gap-3 mb-3">
              <LottieVector variant="orbit" className="w-11 h-11 shrink-0" />
              <p className="font-mono text-xs uppercase tracking-wider text-purple-400">
                Python 3.15.2
              </p>
            </div>

            <h1 className="text-3xl sm:text-4xl lg:text-[42px] font-semibold tracking-tight text-white leading-[1.15]">
              Every Python syntax construct, statement, and{" "}
              <span className="text-purple-400">standard library module</span> in one place.
            </h1>

            <p className="mt-4 text-base text-neutral-300 max-w-xl leading-relaxed">
              Browse {index.total} official documentation pages, jump straight to any syntax rule,
              and run code live in the playground.
            </p>

            <div className="mt-7 flex flex-wrap items-center gap-3">
              <Link
                href="/docs/tutorial/index"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-purple-600 hover:bg-purple-500 text-white text-sm font-medium transition-colors"
              >
                <span>Start Tutorial</span>
                <ArrowRight className="w-4 h-4" />
              </Link>

              <Link
                href="/syntax"
                className="inline-flex items-center gap-2 px-4 py-2.5 rounded-md bg-[#0a0a0a] hover:bg-neutral-900 text-sm font-medium text-purple-300 hover:text-white transition-colors"
              >
                <span>Syntax Map</span>
              </Link>

              <Link
                href="/docs/reference/grammar"
                className="px-2 py-2 text-sm font-medium text-neutral-300 hover:text-purple-400 underline underline-offset-4 decoration-purple-500/40"
              >
                PEG Grammar
              </Link>
            </div>
          </div>

          {/* Practical Code Specimen */}
          <div className="lg:col-span-5 rounded-md bg-[#0a0a0a] text-white overflow-hidden">
            <div className="px-4 py-2.5 bg-[#111111] flex items-center justify-between text-xs font-mono text-neutral-400">
              <span>example.py</span>
              <Link
                href="/docs/reference/compound_stmts#the-match-statement"
                className="text-purple-400 hover:text-purple-300 hover:underline"
              >
                match / type →
              </Link>
            </div>
            <pre className="p-4 font-mono text-xs leading-6 overflow-x-auto text-neutral-100">
              <code>{`type Point[T] = tuple[T, T]

def classify(pt: Point[int]) -> str:
    match pt:
        case (0, 0):
            return "origin"
        case (x, y) if x == y:
            return f"diagonal at {x}"
        case (x, y):
            return f"({x}, {y})"`}</code>
            </pre>
          </div>
        </section>

        {/* Progress */}
        <HomeProgressBar totalPages={index.total} />

        {/* Asymmetric Two-Column Reading List & Syntax Lookup */}
        <section className="grid grid-cols-1 lg:grid-cols-12 gap-10">
          <div className="lg:col-span-5">
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="text-lg font-semibold tracking-tight text-white">Tutorial Path</h2>
              <Link
                href="/docs/tutorial/index"
                className="text-xs font-medium text-purple-400 hover:text-purple-300 hover:underline"
              >
                View all
              </Link>
            </div>

            <ol className="space-y-1.5">
              {tutorialPages.map((p, idx) => (
                <li key={p.slug}>
                  <Link
                    href={`/docs/${p.slug}`}
                    className="group px-3 py-2.5 rounded-md bg-[#0a0a0a] hover:bg-neutral-900 flex items-baseline gap-3 transition-colors"
                  >
                    <span className="font-mono text-xs text-purple-400 w-5 shrink-0">
                      {String(idx + 1).padStart(2, "0")}
                    </span>
                    <span className="text-sm font-medium text-white group-hover:text-purple-300 flex-1 truncate">
                      {p.title}
                    </span>
                    <ArrowRight className="w-3.5 h-3.5 text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                  </Link>
                </li>
              ))}
            </ol>
          </div>

          <div className="lg:col-span-7">
            <div className="flex items-baseline justify-between mb-4">
              <h2 className="text-lg font-semibold tracking-tight text-white">
                Core Syntax
              </h2>
              <Link
                href="/syntax"
                className="text-xs font-medium text-purple-400 hover:text-purple-300 hover:underline"
              >
                All constructs
              </Link>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2.5">
              {syntaxHighlights.map((item) => (
                <Link
                  key={item.name}
                  href={item.href}
                  className="group p-3.5 rounded-md bg-[#0a0a0a] hover:bg-neutral-900 transition-colors"
                >
                  <div className="text-sm font-medium text-white group-hover:text-purple-300 truncate">
                    {item.name}
                  </div>
                  <div className="mt-1.5 font-mono text-xs text-purple-400 truncate">
                    {item.syntax}
                  </div>
                </Link>
              ))}
            </div>
          </div>
        </section>

        {/* Sections Directory */}
        <section>
          <h2 className="text-xl font-semibold tracking-tight text-white mb-5">Sections</h2>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-3">
            {SECTIONS.map((sec) => {
              const count = (bySection[sec.id] || []).length;
              return (
                <Link
                  key={sec.id}
                  href={`/docs/${sec.entrySlug}`}
                  className="group p-4 rounded-md bg-[#0a0a0a] hover:bg-neutral-900 flex flex-col justify-between transition-colors"
                >
                  <div>
                    <div className="flex items-baseline justify-between gap-2 mb-1.5">
                      <span className="font-mono text-[11px] uppercase tracking-wider text-purple-400">
                        {sec.level}
                      </span>
                      <span className="font-mono text-xs text-neutral-400">{count}</span>
                    </div>
                    <h3 className="font-semibold text-[15px] text-white group-hover:text-purple-300 transition-colors">
                      {sec.label}
                    </h3>
                    <p className="mt-1.5 text-xs text-neutral-400 leading-relaxed">
                      {sec.description}
                    </p>
                  </div>
                </Link>
              );
            })}
          </div>
        </section>

        <footer className="pt-4 flex items-center justify-between text-xs text-neutral-500">
          <span>Pythonify</span>
          <span className="font-mono text-purple-400">Python 3.15.2</span>
        </footer>
      </main>
    </div>
  );
}
