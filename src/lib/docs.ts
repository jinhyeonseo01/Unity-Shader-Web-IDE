import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import { normalizePathSlashes } from "./path-utils";
import type { Locale } from "./i18n";
import { t, type I18nTextKey } from "./i18n-text";
import { localizeDocEntryForLocale } from "./docs-localization";
import {
  toRoutePath,
} from "./doc-routes";

export type DocEntry = {
  relativePath: string;
  routePath: string;
  title: string;
  description: string;
  content: string;
};

export type SidebarGroup = {
  id: string;
  title: string;
  description?: string;
  docs: DocEntry[];
  defaultOpen?: boolean;
};

export type SidebarSection = {
  id: string;
  title: string;
  description: string;
  groups: SidebarGroup[];
};

type SidebarBucket = "core" | "imported" | "generated";
type ChapterBand = {
  id: string;
  titleKey: I18nTextKey;
  descriptionKey: I18nTextKey;
  start: number;
  end: number;
};

const sorter = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
const docsRoot = path.join(process.cwd(), "book");
const coreChapterBands: ChapterBand[] = [
  {
    id: "foundations",
    titleKey: "docs.band.foundations.title",
    descriptionKey: "docs.band.foundations.description",
    start: 0,
    end: 9,
  },
  {
    id: "pipeline-practice",
    titleKey: "docs.band.pipeline.title",
    descriptionKey: "docs.band.pipeline.description",
    start: 10,
    end: 22,
  },
  {
    id: "subculture-research",
    titleKey: "docs.band.subculture.title",
    descriptionKey: "docs.band.subculture.description",
    start: 23,
    end: 34,
  },
  {
    id: "tech-deep-dive",
    titleKey: "docs.band.deepdive.title",
    descriptionKey: "docs.band.deepdive.description",
    start: 35,
    end: 48,
  },
];

let docsCache: DocEntry[] | null = null;
const localizedDocsCache = new Map<Locale, DocEntry[]>();

export function getAllDocs(): DocEntry[] {
  if (docsCache) {
    return docsCache;
  }

  if (!fs.existsSync(docsRoot)) {
    throw new Error(`book 디렉터리를 찾을 수 없습니다: ${docsRoot}`);
  }

  const docs = collectDocs(docsRoot);
  docs.sort((a, b) => sorter.compare(a.relativePath, b.relativePath));
  docsCache = docs;
  return docs;
}

export function getDocByRelativePath(relativePath: string): DocEntry | undefined {
  const normalized = normalizePath(relativePath);
  return getAllDocs().find((doc) => doc.relativePath === normalized);
}

export function getDocsForLocale(locale: Locale = "ko"): DocEntry[] {
  if (locale === "ko" || locale === "zh" || locale === "ja") {
    return getAllDocs();
  }

  const cached = localizedDocsCache.get(locale);
  if (cached) {
    return cached;
  }

  const localizedDocs = getAllDocs().map((doc) => localizeDocEntry(doc, locale));
  localizedDocsCache.set(locale, localizedDocs);
  return localizedDocs;
}

export function getLocalizedDocByRelativePath(
  relativePath: string,
  locale: Locale = "ko",
): DocEntry | undefined {
  const normalized = normalizePath(relativePath);
  return getDocsForLocale(locale).find((doc) => doc.relativePath === normalized);
}

export function groupDocsForSidebar(docs: DocEntry[], locale: Locale = "ko"): SidebarSection[] {
  const buckets: Record<SidebarBucket, DocEntry[]> = {
    core: [],
    imported: [],
    generated: [],
  };

  for (const doc of docs) {
    if (doc.routePath === "/") {
      continue;
    }

    buckets[classifySidebarBucket(doc.relativePath)].push(doc);
  }

  const sections: SidebarSection[] = [];
  const coreGroups = buildCoreGroups(buckets.core, locale);
  const importedGroups = buildPathGroups(buckets.imported, "imported/", locale);
  if (coreGroups.length) {
    sections.push({
      id: "core",
      title: t(locale, "docs.section.core.title"),
      description: t(locale, "docs.section.core.description"),
      groups: coreGroups,
    });
  }
  if (importedGroups.length) {
    sections.push({
      id: "imported",
      title: t(locale, "docs.section.imported.title"),
      description: t(locale, "docs.section.imported.description"),
      groups: importedGroups,
    });
  }

  return sections;
}

function collectDocs(currentDir: string, relativeDir = ""): DocEntry[] {
  const docs: DocEntry[] = [];
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });
  entries.sort((a, b) => sorter.compare(a.name, b.name));

  for (const entry of entries) {
    if (entry.name === ".vitepress" || entry.name === "i18n") {
      continue;
    }

    const absolutePath = path.join(currentDir, entry.name);
    const relativePath = relativeDir
      ? path.posix.join(relativeDir, entry.name)
      : entry.name;

    if (entry.isDirectory()) {
      docs.push(...collectDocs(absolutePath, relativePath));
      continue;
    }

    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".md")) {
      continue;
    }

    docs.push(readDocEntry(absolutePath, relativePath));
  }

  return docs;
}

function readDocEntry(filePath: string, relativePath: string): DocEntry {
  const raw = fs.readFileSync(filePath, "utf8");
  const parsed = matter(raw);
  const title = readTitle(parsed.data.title, parsed.content, relativePath);
  const description = readDescription(parsed.data.description);

  return {
    relativePath: normalizePath(relativePath),
    routePath: toRoutePath(relativePath),
    title,
    description,
    content: parsed.content,
  };
}

function readTitle(frontmatterTitle: unknown, markdownBody: string, relativePath: string): string {
  if (typeof frontmatterTitle === "string" && frontmatterTitle.trim()) {
    return frontmatterTitle.trim();
  }

  const headingMatch = markdownBody.match(/^#\s+(.+)$/m);
  if (headingMatch && headingMatch[1].trim()) {
    return headingMatch[1].trim();
  }

  return path.basename(relativePath, ".md");
}

function readDescription(frontmatterDescription: unknown): string {
  if (typeof frontmatterDescription === "string") {
    return frontmatterDescription.trim();
  }
  return "";
}

function normalizePath(input: string): string {
  return normalizePathSlashes(input);
}

function localizeDocEntry(doc: DocEntry, locale: Locale): DocEntry {
  return localizeDocEntryForLocale(doc, locale);
}

function classifySidebarBucket(relativePath: string): SidebarBucket {
  if (relativePath.startsWith("imported/")) {
    return "imported";
  }
  if (relativePath.startsWith("generated/")) {
    return "generated";
  }
  return "core";
}

function buildCoreGroups(docs: DocEntry[], locale: Locale): SidebarGroup[] {
  const groups = coreChapterBands.map((band) => ({
    id: band.id,
    title: t(locale, band.titleKey),
    description: t(locale, band.descriptionKey),
    start: band.start,
    end: band.end,
    docs: [] as DocEntry[],
    defaultOpen: band.id === "foundations",
  }));
  const uncategorized: DocEntry[] = [];

  for (const doc of docs) {
    const chapterNo = extractChapterNumber(doc.relativePath);
    if (chapterNo === null) {
      uncategorized.push(doc);
      continue;
    }

    const matchedGroup = groups.find(
      (group) => chapterNo >= group.start && chapterNo <= group.end,
    );

    if (matchedGroup) {
      matchedGroup.docs.push(doc);
      continue;
    }

    uncategorized.push(doc);
  }

  const result: SidebarGroup[] = groups
    .filter((group) => group.docs.length > 0)
    .map(({ start, end, ...group }) => group);
  if (uncategorized.length > 0) {
    result.push({
      id: "misc",
      title: t(locale, "docs.group.misc.title"),
      description: t(locale, "docs.group.misc.description"),
      docs: uncategorized,
      defaultOpen: false,
    });
  }

  return result;
}

function buildPathGroups(docs: DocEntry[], prefix: string, locale: Locale): SidebarGroup[] {
  const grouped = new Map<string, DocEntry[]>();

  for (const doc of docs) {
    const key = groupKeyFromPath(doc.relativePath, prefix);
    const bucket = grouped.get(key);
    if (bucket) {
      bucket.push(doc);
      continue;
    }
    grouped.set(key, [doc]);
  }

  return Array.from(grouped.entries())
    .sort(([a], [b]) => {
      const priorityDiff = getPathGroupPriority(prefix, a) - getPathGroupPriority(prefix, b);
      if (priorityDiff !== 0) {
        return priorityDiff;
      }
      return sorter.compare(a, b);
    })
    .map(([key, groupedDocs], index) => ({
      id: `${prefix.replace(/\W+/g, "-")}${key}`,
      title: formatGroupTitle(key, locale),
      docs: sortDocsInPathGroup(groupedDocs, prefix, key),
      defaultOpen: isDefaultOpenPathGroup(prefix, key, index),
    }));
}

function isDefaultOpenPathGroup(prefix: string, key: string, index: number): boolean {
  if (index === 0) {
    return true;
  }
  return prefix === "generated/" && key === "graph-view";
}

function getPathGroupPriority(prefix: string, key: string): number {
  if (prefix !== "generated/") {
    return 100;
  }

  if (key === "overview") {
    return 0;
  }

  if (key === "graph-view") {
    return 1;
  }

  if (/^urp-/i.test(key)) {
    return 2;
  }

  return 100;
}

function sortDocsInPathGroup(docs: DocEntry[], prefix: string, groupKey: string): DocEntry[] {
  const sorted = [...docs];
  sorted.sort((a, b) => {
    const priorityDiff =
      getDocPriorityInPathGroup(a.relativePath, prefix, groupKey) -
      getDocPriorityInPathGroup(b.relativePath, prefix, groupKey);
    if (priorityDiff !== 0) {
      return priorityDiff;
    }
    return sorter.compare(a.relativePath, b.relativePath);
  });
  return sorted;
}

function getDocPriorityInPathGroup(relativePath: string, prefix: string, groupKey: string): number {
  const normalizedPath = relativePath.toLowerCase();
  if (prefix === "generated/" && groupKey === "overview" && normalizedPath === "generated/readme.md") {
    return 999;
  }

  if (prefix !== "generated/" || !/^urp-/i.test(groupKey)) {
    return 100;
  }

  const inVersionPath = stripLeading(relativePath, `generated/${groupKey}/`);
  if (inVersionPath === "symbols/files.md") {
    return 0;
  }
  if (inVersionPath === "symbols/shader-files.md") {
    return 1;
  }
  if (inVersionPath === "xref/lit-key-symbols.md" || inVersionPath === "urp-lit-map.md") {
    return 2;
  }
  if (inVersionPath.startsWith("symbols/")) {
    return 3;
  }
  return 100;
}

function stripLeading(input: string, prefix: string): string {
  if (input.startsWith(prefix)) {
    return input.slice(prefix.length);
  }
  return input;
}

function groupKeyFromPath(relativePath: string, prefix: string): string {
  const stripped = relativePath.startsWith(prefix)
    ? relativePath.slice(prefix.length)
    : relativePath;
  const [firstSegment] = stripped.split("/");
  if (!firstSegment || firstSegment.toLowerCase().endsWith(".md")) {
    return "overview";
  }
  return firstSegment;
}

function formatGroupTitle(key: string, locale: Locale): string {
  if (key === "overview") {
    return t(locale, "docs.group.overview");
  }

  if (key === "graph-view") {
    return t(locale, "quicklink.graphViewer");
  }

  return key
    .replace(/\.md$/i, "")
    .split(/[-_]+/g)
    .filter(Boolean)
    .map((part) =>
      /^[a-z]{2,4}$/i.test(part)
        ? part.toUpperCase()
        : part.slice(0, 1).toUpperCase() + part.slice(1),
    )
    .join(" ");
}

function extractChapterNumber(relativePath: string): number | null {
  const filename = path.posix.basename(relativePath);
  const match = filename.match(/^(\d{2})-/);
  if (!match) {
    return null;
  }
  return Number(match[1]);
}
