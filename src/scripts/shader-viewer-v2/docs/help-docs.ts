import { getCollection, type CollectionEntry } from "astro:content";
import { sanitizeRenderedMarkdownHtml } from "../../../lib/rendered-html-sanitizer";
import type {
  ViewerHelpCatalog,
  ViewerHelpDoc,
  ViewerHelpLocale,
  ViewerHelpSection,
  ViewerHelpSectionId,
} from "./help-doc-types";

type IdeHelpDocEntry = CollectionEntry<"ideHelpDocs">;
type HelpMarkdownModule = {
  rawContent: () => string;
  compiledContent: () => Promise<string>;
};

const VIEWER_HELP_SECTION_ORDER: ViewerHelpSectionId[] = [
  "overview",
  "workspace",
  "intellisense",
  "support",
];

const VIEWER_HELP_SECTION_LABELS: Record<
  ViewerHelpLocale,
  Record<ViewerHelpSectionId, string>
> = {
  ko: {
    overview: "시작하기",
    workspace: "Workspaces",
    intellisense: "IntelliSense",
    support: "문제 해결",
  },
  en: {
    overview: "Getting Started",
    workspace: "Workspaces",
    intellisense: "IntelliSense",
    support: "Troubleshooting",
  },
  zh: {
    overview: "开始使用",
    workspace: "工作区",
    intellisense: "IntelliSense",
    support: "故障排查",
  },
  ja: {
    overview: "はじめに",
    workspace: "ワークスペース",
    intellisense: "IntelliSense",
    support: "トラブルシューティング",
  },
};

const helpMarkdownModules = import.meta.glob<HelpMarkdownModule>([
  "./content/ko/*.md",
  "./content/en/*.md",
  "./content/zh/*.md",
  "./content/ja/*.md",
]);

export async function getViewerHelpCatalog(locale: ViewerHelpLocale): Promise<ViewerHelpCatalog> {
  const entries = assertUniqueLocalizedHelpDocIds(
    (await getCollection("ideHelpDocs"))
      .map((entry) => toLocalizedHelpDoc(entry))
      .filter((entry): entry is LocalizedHelpDocRecord => !!entry),
  );
  const localeEntries = entries
    .filter((entry) => entry.locale === locale)
    .sort((a, b) => {
      const sectionDelta =
        VIEWER_HELP_SECTION_ORDER.indexOf(a.entry.data.section)
        - VIEWER_HELP_SECTION_ORDER.indexOf(b.entry.data.section);
      if (sectionDelta !== 0) {
        return sectionDelta;
      }

      if (a.entry.data.order !== b.entry.data.order) {
        return a.entry.data.order - b.entry.data.order;
      }

      return a.docId.localeCompare(b.docId, "en");
    });

  const docs = await Promise.all(
    localeEntries.map(async ({ entry, docId }) => ({
      sectionId: entry.data.section,
      doc: await buildViewerHelpDoc(locale, docId, entry),
    })),
  );

  const sections: ViewerHelpSection[] = VIEWER_HELP_SECTION_ORDER
    .map((sectionId) => {
      const sectionDocs = docs
        .filter((entry) => entry.sectionId === sectionId)
        .map((entry) => entry.doc);
      if (sectionDocs.length === 0) {
        return null;
      }

      return {
        sectionId,
        label: VIEWER_HELP_SECTION_LABELS[locale][sectionId],
        docs: sectionDocs,
      } satisfies ViewerHelpSection;
    })
    .filter((section): section is ViewerHelpSection => !!section);

  return {
    locale,
    sections,
  };
}

type LocalizedHelpDocRecord = {
  locale: ViewerHelpLocale;
  docId: string;
  entry: IdeHelpDocEntry;
};

function assertUniqueLocalizedHelpDocIds(
  entries: LocalizedHelpDocRecord[],
): LocalizedHelpDocRecord[] {
  const seen = new Set<string>();
  for (const entry of entries) {
    const localizedId = `${entry.locale}/${entry.docId}`;
    if (seen.has(localizedId)) {
      throw new Error(`Duplicate localized help doc id: ${localizedId}`);
    }
    seen.add(localizedId);
  }
  return entries;
}

function toLocalizedHelpDoc(entry: IdeHelpDocEntry): LocalizedHelpDocRecord | null {
  const normalizedId = normalizeContentEntryId(entry.id);
  const [locale, ...rest] = normalizedId.split("/");
  if (!isViewerHelpLocale(locale) || rest.length === 0) {
    return null;
  }

  const stem = rest.join("/").replace(/\.md$/i, "");
  if (!stem) {
    return null;
  }

  return {
    locale,
    docId: stem,
    entry,
  };
}

async function buildViewerHelpDoc(
  locale: ViewerHelpLocale,
  docId: string,
  entry: IdeHelpDocEntry,
): Promise<ViewerHelpDoc> {
  const module = await loadHelpMarkdownModule(locale, docId);
  const markdown = normalizeMarkdownSource(
    module ? String(module.rawContent() || "") : String(entry.body || ""),
  );
  const html = module ? sanitizeRenderedMarkdownHtml(String(await module.compiledContent())) : "";

  return {
    docId,
    title: entry.data.title,
    summary: entry.data.summary,
    markdown,
    html,
  };
}

async function loadHelpMarkdownModule(
  locale: ViewerHelpLocale,
  docId: string,
): Promise<HelpMarkdownModule | null> {
  const loader = helpMarkdownModules[`./content/${locale}/${docId}.md`];
  if (!loader) {
    return null;
  }

  return loader();
}

function normalizeContentEntryId(entryId: string): string {
  const normalized = String(entryId || "").replace(/\\/g, "/");
  return normalized.toLowerCase().endsWith(".md") ? normalized : `${normalized}.md`;
}

function isViewerHelpLocale(value: string): value is ViewerHelpLocale {
  return value === "ko" || value === "en" || value === "zh" || value === "ja";
}

function normalizeMarkdownSource(value: string): string {
  return String(value || "").replace(/^\uFEFF?(?:\r?\n)+/, "");
}
