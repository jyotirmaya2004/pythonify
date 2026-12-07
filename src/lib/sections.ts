export interface DocHeading {
  id: string;
  text: string;
}

export interface DocIndexEntry {
  slug: string;
  filePath: string;
  title: string;
  section: string;
  description: string;
  headings: DocHeading[];
  order: number[] | null;
}

export interface DocsIndexData {
  generatedAt: string;
  total: number;
  pages: DocIndexEntry[];
}

export interface SectionMeta {
  id: string;
  label: string;
  shortLabel: string;
  description: string;
  level: "Beginner" | "Core" | "Reference";
  entrySlug: string;
}

export const SECTIONS: SectionMeta[] = [
  {
    id: "tutorial",
    label: "Python Tutorial",
    shortLabel: "Tutorial",
    description: "Step-by-step introduction to Python syntax, control flow, data structures, modules, and classes.",
    level: "Beginner",
    entrySlug: "tutorial/index",
  },
  {
    id: "reference",
    label: "Language Reference",
    shortLabel: "Syntax & Grammar",
    description: "Complete formal specification of every Python keyword, operator, statement, expression, and data model.",
    level: "Core",
    entrySlug: "reference/index",
  },
  {
    id: "builtins",
    label: "Built-ins & Types",
    shortLabel: "Built-ins",
    description: "Built-in functions, constants, exceptions, and fundamental data types.",
    level: "Core",
    entrySlug: "library/functions",
  },
  {
    id: "library",
    label: "Standard Library",
    shortLabel: "Stdlib",
    description: "Built-in modules: collections, asyncio, pathlib, typing, json, re, sqlite3, and more.",
    level: "Reference",
    entrySlug: "library/index",
  },
  {
    id: "howto",
    label: "HOWTO Guides",
    shortLabel: "HOWTOs",
    description: "Practical guides on regex, sorting, functional programming, logging, descriptors, and typing.",
    level: "Core",
    entrySlug: "howto/index",
  },
  {
    id: "general",
    label: "Python Glossary",
    shortLabel: "Glossary",
    description: "Definitions of core Python terms, concepts, and syntax terminology.",
    level: "Beginner",
    entrySlug: "glossary",
  },
];

export const SECTION_MAP: Record<string, SectionMeta> = Object.fromEntries(
  SECTIONS.map((s) => [s.id, s])
);
