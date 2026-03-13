import type { ViewerHelpCatalog, ViewerHelpDoc } from "../docs/help-doc-types";
import {
  parseDeepLinkStateFromUrl as parseDeepLinkStateFromUrlCore,
  resolveConfiguredSiteOrigin as resolveConfiguredSiteOriginCore,
  type ParsedDeepLinkState,
} from "../workspace/share-link";
import {
  parseViewerV2WorkbenchPageId,
  type ViewerV2WorkbenchPageId,
} from "../state/workbench-state";
import type { ViewerV2Locale } from "../i18n";
import type { ViewerV2LocaleRouteMap } from "./runtime-state";
import {
  buildHelpDocsById,
  loadHelpCatalogFallback,
  parseHelpDocIdFromUrl,
  parsePreloadedHelpCatalog,
  resolveInitialActiveHelpDocId,
} from "./routing-help-docs";
import {
  normalizeRoutePath,
  parseViewerLocale,
  resolveLocaleRouteMap,
} from "./routing-locale";

export type BootstrapRouting = {
  locale: ViewerV2Locale;
  localeRoutes: ViewerV2LocaleRouteMap;
  routePageId: ViewerV2WorkbenchPageId;
  workbenchPageRoutes: Record<ViewerV2WorkbenchPageId, string>;
  deepLink: ParsedDeepLinkState;
  deepLinkHelpDocId: string | null;
  helpCatalog: ViewerHelpCatalog;
  helpDocsById: Map<string, ViewerHelpDoc>;
  activeHelpDocId: string | null;
};

export {
  normalizeRoutePath,
  parseHelpDocIdFromUrl,
  parsePreloadedHelpCatalog,
  parseViewerLocale,
  resolveLocaleRouteMap,
};

export function parseDeepLinkStateFromUrl(): ParsedDeepLinkState {
  return parseDeepLinkStateFromUrlCore();
}

export function resolveConfiguredSiteOrigin(): string {
  return resolveConfiguredSiteOriginCore();
}

export async function resolveBootstrapRouting(root: HTMLElement): Promise<BootstrapRouting> {
  const locale = parseViewerLocale(root.dataset.locale);
  const localeRoutes = resolveLocaleRouteMap(root);
  const routePageId = parseViewerV2WorkbenchPageId(root.dataset.workbenchPage) || "code";
  const deepLink = parseDeepLinkStateFromUrl();
  const deepLinkHelpDocId = parseHelpDocIdFromUrl();
  const helpCatalog =
    parsePreloadedHelpCatalog(root, locale) || (await loadHelpCatalogFallback(locale));
  const helpDocsById = buildHelpDocsById(helpCatalog);
  return {
    locale,
    localeRoutes,
    routePageId,
    workbenchPageRoutes: localeRoutes[locale],
    deepLink,
    deepLinkHelpDocId,
    helpCatalog,
    helpDocsById,
    activeHelpDocId: resolveInitialActiveHelpDocId(helpCatalog, deepLinkHelpDocId),
  };
}
