import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";
import docsIndexJson from "@/data/docs-index.json";
import type { DocIndexEntry, DocsIndexData } from "./sections";

const DOCS_ROOT = path.resolve(process.cwd(), "python-3.15-docs-html");
const docsIndex = docsIndexJson as DocsIndexData;

export interface TocItem {
  id: string;
  text: string;
  level: 2 | 3 | 4;
}

export interface BreadcrumbItem {
  label: string;
  href: string;
}

export interface NavLink {
  title: string;
  href: string;
}

export interface ParsedDocPage {
  slug: string;
  filePath: string;
  section: string;
  title: string;
  description: string;
  html: string;
  toc: TocItem[];
  breadcrumbs: BreadcrumbItem[];
  prev: NavLink | null;
  next: NavLink | null;
}

export function getDocsIndex(): DocsIndexData {
  return docsIndex;
}

export function getPagesBySection(): Record<string, DocIndexEntry[]> {
  const grouped: Record<string, DocIndexEntry[]> = {};
  for (const page of docsIndex.pages) {
    if (!grouped[page.section]) {
      grouped[page.section] = [];
    }
    grouped[page.section].push(page);
  }
  return grouped;
}

const ALLOWED_PREFIXES = ["tutorial/", "reference/", "builtins/", "library/", "howto/"];
const ALLOWED_ROOT_FILES = new Set(["glossary.html"]);

function resolveDocFile(slugParts: string[]): { filePath: string; slug: string } | null {
  const joined = slugParts
    .map((p) => p.replace(/\.html$/i, ""))
    .filter(Boolean)
    .join("/");

  const candidates = joined
    ? [`${joined}.html`, `${joined}/index.html`]
    : ["tutorial/index.html"];

  for (const rel of candidates) {
    const normalizedRel = rel.replace(/\\/g, "/");
    const isAllowed =
      ALLOWED_ROOT_FILES.has(normalizedRel) ||
      ALLOWED_PREFIXES.some((prefix) => normalizedRel.startsWith(prefix));
    if (!isAllowed) {
      continue;
    }

    const resolved = path.resolve(DOCS_ROOT, normalizedRel);
    if (!resolved.startsWith(DOCS_ROOT + path.sep)) {
      continue;
    }
    if (fs.existsSync(resolved) && fs.statSync(resolved).isFile()) {
      return {
        filePath: normalizedRel,
        slug: normalizedRel.replace(/\.html$/i, ""),
      };
    }
  }
  return null;
}

function rewriteDocHref(rawHref: string | undefined, currentDir: string): string | null {
  if (!rawHref) return null;
  const href = rawHref.trim();
  if (!href) return null;

  // Anchor on current page
  if (href.startsWith("#")) return href;

  // External or special protocol
  if (/^(https?:|mailto:|javascript:|data:)/i.test(href)) {
    return href;
  }

  const [urlPath, hash] = href.split("#");
  const normalizedJoined = path.posix.normalize(
    currentDir ? `${currentDir}/${urlPath}` : urlPath
  );

  // Prevent escaping docs root
  if (normalizedJoined.startsWith("..")) {
    return href;
  }

  // Static/download/image assets
  if (
    normalizedJoined.startsWith("_images/") ||
    normalizedJoined.startsWith("_static/") ||
    normalizedJoined.startsWith("_downloads/") ||
    normalizedJoined.startsWith("_sources/")
  ) {
    return `/docs-assets/${normalizedJoined}${hash ? `#${hash}` : ""}`;
  }

  // HTML page link -> /docs/...
  if (normalizedJoined.endsWith(".html") || !path.posix.extname(normalizedJoined)) {
    const cleanSlug = normalizedJoined.replace(/\.html$/i, "");
    return `/docs/${cleanSlug}${hash ? `#${hash}` : ""}`;
  }

  return `/docs-assets/${normalizedJoined}${hash ? `#${hash}` : ""}`;
}

function rewriteAssetSrc(rawSrc: string | undefined, currentDir: string): string | null {
  if (!rawSrc) return null;
  const src = rawSrc.trim();
  if (/^(https?:|data:)/i.test(src)) return src;

  const normalized = path.posix.normalize(
    currentDir ? `${currentDir}/${src}` : src
  );
  if (normalized.startsWith("..")) return src;
  return `/docs-assets/${normalized}`;
}

function cleanText(text: string): string {
  return text.replace(/¶/g, "").replace(/\s+/g, " ").trim();
}

export function getDocPage(slugParts: string[]): ParsedDocPage | null {
  const resolved = resolveDocFile(slugParts);
  if (!resolved) return null;

  const fullPath = path.join(DOCS_ROOT, resolved.filePath);
  const rawHtml = fs.readFileSync(fullPath, "utf-8");
  const $ = cheerio.load(rawHtml);

  const currentDir = path.posix.dirname(resolved.filePath) === "."
    ? ""
    : path.posix.dirname(resolved.filePath);

  const rawTitle =
    $('meta[property="og:title"]').attr("content") ||
    $("h1").first().text() ||
    $("title").text() ||
    resolved.slug;
  const title = cleanText(
    rawTitle.replace(/\s*—\s*Python [\d.]+ documentation\s*$/i, "")
  );

  const description = cleanText(
    $('meta[name="description"]').attr("content") ||
      $('div.body[role="main"] p').first().text() ||
      ""
  ).slice(0, 220);

  // Extract prev / next from <link rel="prev"> and <link rel="next">
  const prevHrefRaw = $('link[rel="prev"]').attr("href");
  const prevTitleRaw = $('link[rel="prev"]').attr("title") || "Previous";
  const prevHref = rewriteDocHref(prevHrefRaw, currentDir);
  const prev: NavLink | null =
    prevHref && prevHref.startsWith("/docs/")
      ? { title: cleanText(prevTitleRaw), href: prevHref }
      : null;

  const nextHrefRaw = $('link[rel="next"]').attr("href");
  const nextTitleRaw = $('link[rel="next"]').attr("title") || "Next";
  const nextHref = rewriteDocHref(nextHrefRaw, currentDir);
  const next: NavLink | null =
    nextHref && nextHref.startsWith("/docs/")
      ? { title: cleanText(nextTitleRaw), href: nextHref }
      : null;

  // Breadcrumbs from .related .nav-item
  const breadcrumbs: BreadcrumbItem[] = [];
  $(".related")
    .first()
    .find("li.nav-item")
    .each((_, el) => {
      const $a = $(el).find("a").first();
      const label = cleanText($a.text());
      const hrefRaw = $a.attr("href");
      if (!label) return;
      if ($(el).hasClass("nav-item-this")) {
        breadcrumbs.push({ label, href: `/docs/${resolved.slug}` });
      } else {
        const rewritten = rewriteDocHref(hrefRaw, currentDir);
        if (rewritten) {
          breadcrumbs.push({ label, href: rewritten });
        }
      }
    });

  // Main body
  const $body = $('div.body[role="main"]').first();
  const $content = $body.length ? $body : $("body");

  // Rewrite all links inside content
  $content.find("a[href]").each((_, el) => {
    const $el = $(el);
    const href = $el.attr("href");
    const rewritten = rewriteDocHref(href, currentDir);
    if (rewritten) {
      $el.attr("href", rewritten);
      if (/^https?:\/\//i.test(rewritten)) {
        $el.attr("target", "_blank");
        $el.attr("rel", "noopener noreferrer");
      }
    }
  });

  // Rewrite all images inside content
  $content.find("img[src]").each((_, el) => {
    const $el = $(el);
    const src = $el.attr("src");
    const rewritten = rewriteAssetSrc(src, currentDir);
    if (rewritten) {
      $el.attr("src", rewritten);
    }
  });

  // Extract ToC from headings inside content
  const toc: TocItem[] = [];
  $content.find("h2, h3, h4").each((_, el) => {
    const $el = $(el);
    const tag = el.tagName.toLowerCase();
    const level = (tag === "h2" ? 2 : tag === "h3" ? 3 : 4) as 2 | 3 | 4;
    const text = cleanText($el.text());
    let id =
      $el.attr("id") ||
      $el.parent("section").attr("id") ||
      $el.find("a.headerlink").attr("href")?.replace(/^#/, "") ||
      "";
    if (!id && text) {
      id = text
        .toLowerCase()
        .replace(/[^a-z0-9]+/g, "-")
        .replace(/^-|-$/g, "");
      $el.attr("id", id);
    }
    if (text && id) {
      toc.push({ id, text, level });
    }
  });

  // Remove script tags inside content for safety
  $content.find("script").remove();

  const section = resolved.filePath.includes("/")
    ? resolved.filePath.split("/")[0]
    : "general";

  return {
    slug: resolved.slug,
    filePath: resolved.filePath,
    section,
    title,
    description,
    html: $content.html() || "",
    toc,
    breadcrumbs,
    prev,
    next,
  };
}
