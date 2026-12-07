import fs from "node:fs";
import path from "node:path";
import * as cheerio from "cheerio";

const DOCS_ROOT = path.resolve(process.cwd(), "python-3.15-docs-html");
const OUT_FILE = path.resolve(process.cwd(), "src/data/docs-index.json");

const ALLOWED_SECTIONS = new Set([
  "tutorial",
  "reference",
  "builtins",
  "library",
  "howto",
]);

const ALLOWED_ROOT_FILES = new Set(["glossary.html"]);

function walkHtmlFiles(dir, base = "") {
  const entries = fs.readdirSync(dir, { withFileTypes: true });
  let files = [];
  for (const entry of entries) {
    if (entry.name.startsWith("_") || entry.name.startsWith(".")) {
      continue;
    }
    const rel = base ? `${base}/${entry.name}` : entry.name;
    const full = path.join(dir, entry.name);
    if (entry.isDirectory()) {
      if (!base && !ALLOWED_SECTIONS.has(entry.name)) {
        continue;
      }
      files = files.concat(walkHtmlFiles(full, rel));
    } else if (entry.isFile() && entry.name.endsWith(".html")) {
      if (!base && !ALLOWED_ROOT_FILES.has(entry.name)) {
        continue;
      }
      files.push(rel);
    }
  }
  return files;
}

function cleanTitle(raw) {
  return raw
    .replace(/\s*—\s*Python [\d.]+ documentation\s*$/i, "")
    .replace(/¶/g, "")
    .replace(/\s+/g, " ")
    .trim();
}

function getSection(relPath) {
  const parts = relPath.split("/");
  if (parts.length === 1) return "general";
  return parts[0];
}

function extractLeadingOrder(title) {
  const m = title.match(/^(\d+(?:\.\d+)*)\.\s+/);
  if (!m) return null;
  return m[1].split(".").map(Number);
}

function compareOrders(a, b) {
  if (a.order && b.order) {
    const len = Math.max(a.order.length, b.order.length);
    for (let i = 0; i < len; i++) {
      const av = a.order[i] ?? -1;
      const bv = b.order[i] ?? -1;
      if (av !== bv) return av - bv;
    }
  }
  if (a.order && !b.order) return -1;
  if (!a.order && b.order) return 1;
  if (a.slug.endsWith("/index") || a.slug === "index") return -1;
  if (b.slug.endsWith("/index") || b.slug === "index") return 1;
  return a.title.localeCompare(b.title);
}

console.log("Scanning", DOCS_ROOT);
const htmlFiles = walkHtmlFiles(DOCS_ROOT);
console.log(`Found ${htmlFiles.length} HTML files.`);

const pages = [];

for (const relPath of htmlFiles) {
  const fullPath = path.join(DOCS_ROOT, relPath);
  const html = fs.readFileSync(fullPath, "utf-8");
  const $ = cheerio.load(html);

  const rawTitle =
    $('meta[property="og:title"]').attr("content") ||
    $("h1").first().text() ||
    $("title").text() ||
    relPath;
  const title = cleanTitle(rawTitle);

  let description =
    $('meta[name="description"]').attr("content") ||
    $('div.body[role="main"] p').first().text() ||
    "";
  description = description.replace(/\s+/g, " ").trim().slice(0, 200);

  const headings = [];
  $('div.body[role="main"] h2, div.body[role="main"] h3').each((_, el) => {
    const $el = $(el);
    const text = $el.text().replace(/¶/g, "").replace(/\s+/g, " ").trim();
    const id =
      $el.attr("id") ||
      $el.parent("section").attr("id") ||
      $el.find("a.headerlink").attr("href")?.replace(/^#/, "") ||
      "";
    if (text && headings.length < 30) {
      headings.push({ id, text });
    }
  });

  const slug = relPath.replace(/\.html$/, "");
  const section = getSection(relPath);
  const order = extractLeadingOrder(title);

  pages.push({
    slug,
    filePath: relPath,
    title,
    section,
    description,
    headings,
    order,
  });
}

pages.sort((a, b) => {
  if (a.section !== b.section) return a.section.localeCompare(b.section);
  return compareOrders(a, b);
});

fs.mkdirSync(path.dirname(OUT_FILE), { recursive: true });
fs.writeFileSync(OUT_FILE, JSON.stringify({ generatedAt: new Date().toISOString(), total: pages.length, pages }, null, 2));
console.log(`Wrote ${pages.length} pages to ${OUT_FILE}`);
