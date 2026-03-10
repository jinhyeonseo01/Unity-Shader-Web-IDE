import { getCollection, type CollectionEntry } from "astro:content";
import { normalizePathSlashes } from "./path-utils";
import type { Locale } from "./i18n";
import { t, type I18nTextKey } from "./i18n-text";
import { stripDocSourceExtension, toCanonicalDocRelativePath } from "./doc-source-path.mjs";
import {
  localizeDocEntryForLocale,
  type LocalizedDocSource,
} from "./docs-localization";
import { toRoutePath } from "./doc-routes";

export type DocEntry = {
  relativePath: string;
  routePath: string;
  title: string;
  description: string;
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

export type DocRenderEntry =
  | CollectionEntry<"authoredDocs">
  | CollectionEntry<"docOverrides">;

export type RenderableDocEntry = {
  doc: DocEntry;
  renderEntry: DocRenderEntry;
  localizedContentAvailable: boolean;
};

type SidebarBucket = "core" | "imported";
type ChapterBand = {
  id: string;
  titleKey: I18nTextKey;
  descriptionKey: I18nTextKey;
  start: number;
  end: number;
};

type AuthoredDocSourceEntry = CollectionEntry<"authoredDocs">;
type LocalizedDocOverrideEntry = CollectionEntry<"docOverrides">;

type BaseDocRecord = {
  doc: DocEntry;
  sourceEntry: AuthoredDocSourceEntry;
};

type DocsState = {
  baseDocs: BaseDocRecord[];
  baseDocByRelativePath: Map<string, BaseDocRecord>;
  overridesByLocale: Map<Locale, Map<string, LocalizedDocOverrideEntry>>;
};

const sorter = new Intl.Collator("en", { numeric: true, sensitivity: "base" });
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

let docsStatePromise: Promise<DocsState> | null = null;
const localizedDocsCache = new Map<Locale, Promise<DocEntry[]>>();

export async function getAllDocs(): Promise<DocEntry[]> {
  const state = await loadDocsState();
  return state.baseDocs.map(({ doc }) => doc);
}

export async function getDocByRelativePath(relativePath: string): Promise<DocEntry | undefined> {
  const normalized = normalizePath(relativePath);
  const state = await loadDocsState();
  return state.baseDocByRelativePath.get(normalized)?.doc;
}

export async function getDocsForLocale(locale: Locale = "ko"): Promise<DocEntry[]> {
  if (locale === "ko") {
    return getAllDocs();
  }

  const cached = localizedDocsCache.get(locale);
  if (cached) {
    return cached;
  }

  const localizedDocsPromise = buildLocalizedDocs(locale);
  localizedDocsCache.set(locale, localizedDocsPromise);
  return localizedDocsPromise;
}

export async function getLocalizedDocByRelativePath(
  relativePath: string,
  locale: Locale = "ko",
): Promise<DocEntry | undefined> {
  const normalized = normalizePath(relativePath);
  const docs = await getDocsForLocale(locale);
  return docs.find((doc) => doc.relativePath === normalized);
}

export async function getRenderableDocByRelativePath(
  relativePath: string,
  locale: Locale = "ko",
): Promise<RenderableDocEntry | undefined> {
  const normalized = normalizePath(relativePath);
  const state = await loadDocsState();
  const baseDoc = state.baseDocByRelativePath.get(normalized);
  if (!baseDoc) {
    return undefined;
  }

  if (locale === "ko") {
    return {
      doc: baseDoc.doc,
      renderEntry: baseDoc.sourceEntry,
      localizedContentAvailable: true,
    };
  }

  const overrideEntry = state.overridesByLocale.get(locale)?.get(normalized);
  return {
    doc: localizeDocEntryForLocale(
      baseDoc.doc,
      locale,
      overrideEntry ? readLocalizedDocSource(overrideEntry, normalized) : null,
    ),
    renderEntry: overrideEntry ?? baseDoc.sourceEntry,
    localizedContentAvailable: !!overrideEntry,
  };
}

export function groupDocsForSidebar(docs: DocEntry[], locale: Locale = "ko"): SidebarSection[] {
  const buckets: Record<SidebarBucket, DocEntry[]> = {
    core: [],
    imported: [],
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

async function loadDocsState(): Promise<DocsState> {
  if (!docsStatePromise) {
    docsStatePromise = buildDocsState();
  }
  return docsStatePromise;
}

async function buildDocsState(): Promise<DocsState> {
  const [authoredEntries, overrideEntries] = await Promise.all([
    getCollection("authoredDocs"),
    getCollection("docOverrides"),
  ]);

  const baseDocs = authoredEntries
    .filter((entry) => isAuthoredDocEntry(entry.id))
    .map((entry) => {
      const relativePath = normalizeCollectionEntryRelativePath(entry.id);
      return {
        doc: {
          relativePath,
          routePath: toRoutePath(relativePath),
          title: readTitle(entry.data.title, entry.body ?? "", relativePath),
          description: readDescription(entry.data.description),
        } satisfies DocEntry,
        sourceEntry: entry,
      };
    })
    .sort((a, b) => sorter.compare(a.doc.relativePath, b.doc.relativePath));

  const baseDocByRelativePath = new Map(
    baseDocs.map((record) => [record.doc.relativePath, record] as const),
  );

  const overridesByLocale = new Map<Locale, Map<string, LocalizedDocOverrideEntry>>();
  for (const entry of overrideEntries) {
    const parsed = parseOverrideEntryId(entry.id);
    if (!parsed) {
      continue;
    }

    const bucket = overridesByLocale.get(parsed.locale) ?? new Map<string, LocalizedDocOverrideEntry>();
    bucket.set(parsed.relativePath, entry);
    overridesByLocale.set(parsed.locale, bucket);
  }

  return {
    baseDocs,
    baseDocByRelativePath,
    overridesByLocale,
  };
}

async function buildLocalizedDocs(locale: Locale): Promise<DocEntry[]> {
  const state = await loadDocsState();
  const overrides = state.overridesByLocale.get(locale) ?? new Map<string, LocalizedDocOverrideEntry>();
  return state.baseDocs.map(({ doc }) =>
    localizeDocEntryForLocale(
      doc,
      locale,
      overrides.has(doc.relativePath)
        ? readLocalizedDocSource(overrides.get(doc.relativePath)!, doc.relativePath)
        : null,
    ),
  );
}

function isAuthoredDocEntry(entryId: string): boolean {
  const normalized = normalizePath(entryId);
  return !normalized.startsWith("generated/") && !normalized.startsWith("i18n/");
}

function normalizeCollectionEntryRelativePath(entryId: string): string {
  return toCanonicalDocRelativePath(normalizePath(entryId));
}

function parseOverrideEntryId(
  entryId: string,
): { locale: Locale; relativePath: string } | null {
  const normalized = normalizePath(entryId);
  const [locale, ...rest] = normalized.split("/");
  if (!isLocale(locale) || rest.length === 0) {
    return null;
  }

  const relativePath = normalizeCollectionEntryRelativePath(rest.join("/"));
  return { locale, relativePath };
}

function readLocalizedDocSource(
  entry: LocalizedDocOverrideEntry,
  relativePath: string,
): LocalizedDocSource {
  return {
    title: readTitle(entry.data.title, entry.body ?? "", relativePath),
    description: readDescription(entry.data.description),
  };
}

function readTitle(frontmatterTitle: unknown, markdownBody: string, relativePath: string): string {
  if (typeof frontmatterTitle === "string" && frontmatterTitle.trim()) {
    return frontmatterTitle.trim();
  }

  const headingMatch = String(markdownBody || "").match(/^#\s+(.+)$/m);
  if (headingMatch && headingMatch[1].trim()) {
    return headingMatch[1].trim();
  }

  const normalized = normalizePath(relativePath);
  const stem = normalized.split("/").pop() || normalized;
  return stripDocSourceExtension(stem);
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

function isLocale(value: string): value is Locale {
  return value === "ko" || value === "en" || value === "zh" || value === "ja";
}

function classifySidebarBucket(relativePath: string): SidebarBucket {
  if (relativePath.startsWith("imported/")) {
    return "imported";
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
    .sort(([a], [b]) => sorter.compare(a, b))
    .map(([key, groupedDocs], index) => ({
      id: `${prefix.replace(/\W+/g, "-")}${key}`,
      title: formatGroupTitle(key, locale),
      docs: sortDocsInPathGroup(groupedDocs),
      defaultOpen: index === 0,
    }));
}

function sortDocsInPathGroup(docs: DocEntry[]): DocEntry[] {
  const sorted = [...docs];
  sorted.sort((a, b) => sorter.compare(a.relativePath, b.relativePath));
  return sorted;
}

function groupKeyFromPath(relativePath: string, prefix: string): string {
  const stripped = relativePath.startsWith(prefix)
    ? relativePath.slice(prefix.length)
    : relativePath;
  const [firstSegment] = stripped.split("/");
  if (!firstSegment || /\.(?:md|mdx)$/iu.test(firstSegment)) {
    return "overview";
  }
  return firstSegment;
}

function formatGroupTitle(key: string, locale: Locale): string {
  if (key === "overview") {
    return t(locale, "docs.group.overview");
  }

  return key
    .replace(/\.(?:md|mdx)$/iu, "")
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
  const filename = relativePath.split("/").pop() || "";
  const match = filename.match(/^(\d{2})-/);
  if (!match) {
    return null;
  }
  return Number(match[1]);
}
