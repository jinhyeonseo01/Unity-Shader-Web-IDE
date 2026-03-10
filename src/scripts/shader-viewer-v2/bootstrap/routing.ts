import type { ViewerV2Locale } from "../i18n";
import type { ViewerHelpCatalog, ViewerHelpDoc, ViewerHelpLocale } from "../docs/help-doc-types";
import {
  parseDeepLinkStateFromUrl as parseDeepLinkStateFromUrlCore,
  resolveConfiguredSiteOrigin as resolveConfiguredSiteOriginCore,
  type ParsedDeepLinkState,
} from "../workspace/share-link";
import {
  parseViewerV2WorkbenchPageId,
  type ViewerV2WorkbenchPageId,
} from "../state/workbench-state";
import { normalizeLocaleCode } from "../../../lib/locale-core";
import type { ViewerV2LocaleRouteMap } from "./runtime-state";

export type BootstrapRouting = {
  locale: ViewerV2Locale;
  localeRoutes: ViewerV2LocaleRouteMap;
  routePageId: ViewerV2WorkbenchPageId;
  workbenchPageRoutes: Record<ViewerV2WorkbenchPageId, string>;
  deepLink: ParsedDeepLinkState;
  helpCatalog: ViewerHelpCatalog;
  helpDocsById: Map<string, ViewerHelpDoc>;
  activeHelpDocId: string | null;
};

export function normalizeRoutePath(pathname: string): string {
  const normalized = String(pathname || "").trim().replace(/\\/g, "/");
  if (!normalized) return "/";
  const withLeadingSlash = normalized.startsWith("/") ? normalized : `/${normalized}`;
  const noTrailingSlash = withLeadingSlash.replace(/\/+$/, "");
  return `${noTrailingSlash || "/"}/`;
}

export function parseViewerLocale(value: unknown): ViewerV2Locale {
  return normalizeLocaleCode(value);
}

export function resolveLocaleRouteMap(root: HTMLElement): ViewerV2LocaleRouteMap {
  const koCode = normalizeRoutePath(root.dataset.routeKoCode || "/ide/");
  const koEdit = normalizeRoutePath(root.dataset.routeKoEdit || "/ide/workspaces/");
  const koIndex = normalizeRoutePath(root.dataset.routeKoIndex || "/ide/index/");
  const koGraph = normalizeRoutePath(root.dataset.routeKoGraph || "/ide/graph/");
  const koDocs = normalizeRoutePath(root.dataset.routeKoDocs || "/ide/docs/");
  const enCode = normalizeRoutePath(root.dataset.routeEnCode || "/en/ide/");
  const enEdit = normalizeRoutePath(root.dataset.routeEnEdit || "/en/ide/workspaces/");
  const enIndex = normalizeRoutePath(root.dataset.routeEnIndex || "/en/ide/index/");
  const enGraph = normalizeRoutePath(root.dataset.routeEnGraph || "/en/ide/graph/");
  const enDocs = normalizeRoutePath(root.dataset.routeEnDocs || "/en/ide/docs/");
  const zhCode = normalizeRoutePath(root.dataset.routeZhCode || "/zh/ide/");
  const zhEdit = normalizeRoutePath(root.dataset.routeZhEdit || "/zh/ide/workspaces/");
  const zhIndex = normalizeRoutePath(root.dataset.routeZhIndex || "/zh/ide/index/");
  const zhGraph = normalizeRoutePath(root.dataset.routeZhGraph || "/zh/ide/graph/");
  const zhDocs = normalizeRoutePath(root.dataset.routeZhDocs || "/zh/ide/docs/");
  const jaCode = normalizeRoutePath(root.dataset.routeJaCode || "/ja/ide/");
  const jaEdit = normalizeRoutePath(root.dataset.routeJaEdit || "/ja/ide/workspaces/");
  const jaIndex = normalizeRoutePath(root.dataset.routeJaIndex || "/ja/ide/index/");
  const jaGraph = normalizeRoutePath(root.dataset.routeJaGraph || "/ja/ide/graph/");
  const jaDocs = normalizeRoutePath(root.dataset.routeJaDocs || "/ja/ide/docs/");
  return {
    ko: { code: koCode, edit: koEdit, index: koIndex, graph: koGraph, docs: koDocs },
    en: { code: enCode, edit: enEdit, index: enIndex, graph: enGraph, docs: enDocs },
    zh: { code: zhCode, edit: zhEdit, index: zhIndex, graph: zhGraph, docs: zhDocs },
    ja: { code: jaCode, edit: jaEdit, index: jaIndex, graph: jaGraph, docs: jaDocs },
  };
}

export function parseDeepLinkStateFromUrl(): ParsedDeepLinkState {
  return parseDeepLinkStateFromUrlCore();
}

export function parseHelpDocIdFromUrl(url: URL = new URL(window.location.href)): string | null {
  const raw = String(url.searchParams.get("doc") || "").trim();
  return raw || null;
}

export function parsePreloadedHelpCatalog(root: HTMLElement, locale: ViewerV2Locale): ViewerHelpCatalog | null {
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
            .filter((doc: ViewerHelpCatalog["sections"][number]["docs"][number]) => !!doc.docId && !!doc.title);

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

export function resolveConfiguredSiteOrigin(): string {
  return resolveConfiguredSiteOriginCore();
}

function buildHelpDocsById(helpCatalog: ViewerHelpCatalog): Map<string, ViewerHelpDoc> {
  const helpDocsById = new Map<string, ViewerHelpDoc>();
  for (const section of helpCatalog.sections) {
    for (const doc of section.docs) {
      helpDocsById.set(doc.docId, doc);
    }
  }
  return helpDocsById;
}

function resolveInitialActiveHelpDocId(
  helpCatalog: ViewerHelpCatalog,
  deepLinkHelpDocId: string | null,
): string | null {
  const helpDocsById = buildHelpDocsById(helpCatalog);
  if (deepLinkHelpDocId && helpDocsById.has(deepLinkHelpDocId)) {
    return deepLinkHelpDocId;
  }
  return helpCatalog.sections.flatMap((section) => section.docs)[0]?.docId || null;
}

export async function resolveBootstrapRouting(root: HTMLElement): Promise<BootstrapRouting> {
  const locale = parseViewerLocale(root.dataset.locale);
  const localeRoutes = resolveLocaleRouteMap(root);
  const routePageId = parseViewerV2WorkbenchPageId(root.dataset.workbenchPage) || "code";
  const deepLink = parseDeepLinkStateFromUrl();
  const deepLinkHelpDocId = parseHelpDocIdFromUrl();
  const helpCatalog = parsePreloadedHelpCatalog(root, locale) || await loadHelpCatalogFallback(locale);
  const helpDocsById = buildHelpDocsById(helpCatalog);
  return {
    locale,
    localeRoutes,
    routePageId,
    workbenchPageRoutes: localeRoutes[locale],
    deepLink,
    helpCatalog,
    helpDocsById,
    activeHelpDocId: resolveInitialActiveHelpDocId(helpCatalog, deepLinkHelpDocId),
  };
}
