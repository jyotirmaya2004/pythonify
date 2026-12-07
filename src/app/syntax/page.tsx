import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Header } from "@/components/Header";
import { LottieVector } from "@/components/LottieVector";
import { SYNTAX_CATEGORIES } from "@/lib/syntax-map";

export const metadata = {
  title: "Complete Python Syntax Map — Pythonify",
  description:
    "Every single Python 3.15 syntax construct, keyword, operator, statement, expression, and data model feature linked to official docs.",
};

export default function SyntaxMapPage() {
  return (
    <div className="min-h-screen flex flex-col bg-black text-white">
      <Header />

      <main className="max-w-6xl w-full mx-auto px-4 sm:px-6 py-10 sm:py-14">
        {/* Editorial Header */}
        <header className="max-w-2xl mb-12">
          <div className="flex items-center gap-3">
            <LottieVector variant="pulse" className="w-10 h-10 shrink-0" />
            <h1 className="text-3xl sm:text-4xl font-semibold tracking-tight text-white">
              Python Syntax Reference
            </h1>
          </div>
          <p className="mt-2.5 text-sm sm:text-base text-neutral-300 leading-relaxed">
            Keywords, operators, statements, pattern matching, and dunder methods.
          </p>

          {/* Category Jump Links */}
          <nav className="mt-6 flex flex-wrap gap-x-5 gap-y-2 text-xs font-medium">
            {SYNTAX_CATEGORIES.map((cat, idx) => (
              <a
                key={cat.id}
                href={`#${cat.id}`}
                className="text-purple-300 hover:text-white underline underline-offset-4 decoration-purple-500/40"
              >
                {String(idx + 1).padStart(2, "0")}. {cat.title}
              </a>
            ))}
          </nav>
        </header>

        {/* Categories: Two-Column Reference Layout */}
        <div className="space-y-14">
          {SYNTAX_CATEGORIES.map((category, idx) => (
            <section
              key={category.id}
              id={category.id}
              className="grid grid-cols-1 lg:grid-cols-12 gap-6 lg:gap-10"
            >
              <div className="lg:col-span-4">
                <span className="font-mono text-xs text-purple-400">
                  {String(idx + 1).padStart(2, "0")}
                </span>
                <h2 className="mt-1 text-lg font-semibold text-white">{category.title}</h2>
                <p className="mt-1.5 text-xs text-neutral-400 leading-relaxed">
                  {category.description}
                </p>
              </div>

              <div className="lg:col-span-8 space-y-2">
                {category.items.map((item) => (
                  <Link
                    key={item.name}
                    href={item.href}
                    className="group p-4 rounded-md bg-[#0a0a0a] hover:bg-neutral-900 flex flex-col sm:flex-row sm:items-start justify-between gap-3 transition-colors"
                  >
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center gap-2">
                        <h3 className="font-medium text-sm text-white group-hover:text-purple-300 transition-colors">
                          {item.name}
                        </h3>
                        <ArrowRight className="w-3.5 h-3.5 text-purple-400 opacity-0 group-hover:opacity-100 transition-opacity shrink-0" />
                      </div>
                      <p className="mt-1 text-xs text-neutral-400 leading-relaxed">
                        {item.summary}
                      </p>
                    </div>

                    <code className="sm:max-w-[300px] shrink-0 px-2.5 py-1 rounded bg-black font-mono text-[11px] text-purple-300 overflow-x-auto">
                      {item.syntax}
                    </code>
                  </Link>
                ))}
              </div>
            </section>
          ))}
        </div>
      </main>
    </div>
  );
}
