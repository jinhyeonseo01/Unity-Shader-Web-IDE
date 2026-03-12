import type {
  ViewerHelpCatalog,
  ViewerHelpDoc,
  ViewerHelpLocale,
} from "../docs/help-doc-types";
import type { ViewerV2Locale } from "../i18n";

export function parseHelpDocIdFromUrl(url: URL = new URL(window.location.href)): string | null {
  const raw = String(url.searchParams.get("doc") || "").trim();
  return raw || null;
}

export function parsePreloadedHelpCatalog(
  root: HTMLElement,
  locale: ViewerV2Locale,
): ViewerHelpCatalog | null {
  const payloadEl = root.querySelector<HTMLScriptElement>("[data-svv2-help-catalog]");
  const raw = String(payloadEl?.textContent || "").trim();
  if (!raw) return null;

  try {
    const parsed = JSON.parse(raw) as Partial<ViewerHelpCatalog>;
    if (!parsed || parsed.locale !== locale || !Array.isArray(parsed.sections)) {
      return null;
    }

    return {
      locale,
      sections: parsed.sections
        .map((section) => {
          const sectionId = String((section as any)?.sectionId || "").trim();
          const label = String((section as any)?.label || "").trim();
          const docsRaw = Array.isArray((section as any)?.docs) ? (section as any).docs : [];
          if (!sectionId || !label) return null;

          const docs = docsRaw
            .map((doc: any): ViewerHelpCatalog["sections"][number]["docs"][number] => ({
              docId: String(doc?.docId || "").trim(),
              title: String(doc?.title || "").trim(),
              summary: String(doc?.summary || "").trim(),
              markdown: String(doc?.markdown || ""),
              html: String(doc?.html || ""),
            }))
            .filter(
              (doc: ViewerHelpCatalog["sections"][number]["docs"][number]) =>
                !!doc.docId && !!doc.title,
            );

          if (docs.length === 0) return null;
          return { sectionId, label, docs };
        })
        .filter((section): section is ViewerHelpCatalog["sections"][number] => !!section),
    };
  } catch (error) {
    console.warn("[shader-viewer-v2] failed to parse preloaded help catalog", error);
    return null;
  }
}

export async function loadHelpCatalogFallback(locale: ViewerHelpLocale): Promise<ViewerHelpCatalog> {
  return {
    locale,
    sections: [],
  };
}

export function buildHelpDocsById(helpCatalog: ViewerHelpCatalog): Map<string, ViewerHelpDoc> {
  const helpDocsById = new Map<string, ViewerHelpDoc>();
  for (const section of helpCatalog.sections) {
    for (const doc of section.docs) {
      helpDocsById.set(doc.docId, doc);
    }
  }
  return helpDocsById;
}

export function resolveInitialActiveHelpDocId(
  helpCatalog: ViewerHelpCatalog,
  deepLinkHelpDocId: string | null,
): string | null {
  const helpDocsById = buildHelpDocsById(helpCatalog);
  if (deepLinkHelpDocId && helpDocsById.has(deepLinkHelpDocId)) {
    return deepLinkHelpDocId;
  }
  return helpCatalog.sections.flatMap((section) => section.docs)[0]?.docId || null;
}
