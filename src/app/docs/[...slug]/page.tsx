import type { Metadata } from "next";
import { notFound } from "next/navigation";
import { Suspense } from "react";
import { DocShell } from "@/components/DocShell";
import { getDocPage, getPagesBySection } from "@/lib/docs";
import type { DocIndexEntry } from "@/lib/sections";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}): Promise<Metadata> {
  const { slug } = await params;
  const page = getDocPage(slug);
  if (!page) {
    return { title: "Page Not Found — Pythonify" };
  }
  return {
    title: `${page.title} — Pythonify (Python 3.15 Docs)`,
    description: page.description || `Official Python 3.15 documentation for ${page.title}`,
  };
}

async function DocPageContent({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  const { slug } = await params;
  const page = getDocPage(slug);
  if (!page) {
    notFound();
  }

  const fullBySection = getPagesBySection();
  const slimBySection: Record<
    string,
    Array<Pick<DocIndexEntry, "slug" | "title" | "section">>
  > = {};

  for (const [sec, items] of Object.entries(fullBySection)) {
    slimBySection[sec] = items.map((p) => ({
      slug: p.slug,
      title: p.title,
      section: p.section,
    }));
  }

  return <DocShell page={page} pagesBySection={slimBySection} />;
}

export default function DocPage({
  params,
}: {
  params: Promise<{ slug: string[] }>;
}) {
  return (
    <Suspense
      fallback={
        <div className="min-h-screen flex items-center justify-center bg-white dark:bg-slate-950 text-slate-500 text-sm">
          Loading documentation...
        </div>
      }
    >
      <DocPageContent params={params} />
    </Suspense>
  );
}
