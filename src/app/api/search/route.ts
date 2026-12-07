import { NextRequest, NextResponse } from "next/server";
import { getDocsIndex } from "@/lib/docs";

export async function GET(req: NextRequest) {
  const q = req.nextUrl.searchParams.get("q")?.trim().toLowerCase() || "";
  const section = req.nextUrl.searchParams.get("section")?.trim() || "";
  const { pages } = getDocsIndex();

  if (!q && !section) {
    return NextResponse.json({
      results: pages.slice(0, 20).map((p) => ({
        slug: p.slug,
        title: p.title,
        section: p.section,
        description: p.description,
      })),
    });
  }

  const scored: Array<{
    score: number;
    slug: string;
    title: string;
    section: string;
    description: string;
    matchedHeading?: string;
  }> = [];

  for (const page of pages) {
    if (section && page.section !== section) continue;
    if (!q) {
      scored.push({
        score: 1,
        slug: page.slug,
        title: page.title,
        section: page.section,
        description: page.description,
      });
      continue;
    }

    let score = 0;
    let matchedHeading: string | undefined;
    const titleLower = page.title.toLowerCase();
    const slugLower = page.slug.toLowerCase();

    if (titleLower === q || slugLower.endsWith(`/${q}`)) score += 100;
    else if (titleLower.startsWith(q)) score += 60;
    else if (titleLower.includes(q)) score += 40;
    else if (slugLower.includes(q)) score += 30;

    for (const h of page.headings) {
      const hLower = h.text.toLowerCase();
      if (hLower.includes(q)) {
        score += hLower.startsWith(q) ? 25 : 15;
        if (!matchedHeading) matchedHeading = h.text;
      }
    }

    if (page.description.toLowerCase().includes(q)) {
      score += 8;
    }

    if (score > 0) {
      scored.push({
        score,
        slug: page.slug,
        title: page.title,
        section: page.section,
        description: page.description,
        matchedHeading,
      });
    }
  }

  scored.sort((a, b) => b.score - a.score);

  return NextResponse.json({
    results: scored.slice(0, 30),
  });
}
