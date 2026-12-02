import type { ViewerV2Locale } from "../i18n";
import { normalizeLocaleCode } from "../../../lib/locale-core";
import type { ViewerV2LocaleRouteMap } from "./runtime-state";

export function normalizeRoutePath(pathname: string): string {
  const normalized = String(pathname || "").trim().replace(/\\/g, "/");
  if (!normalized) return "/";
  const withLeadingSlash = normalized.startsWith("/") ? normalized : `/${normalized}`;
  const noTrailingSlash = withLeadingSlash.replace(/\/+$/, "");
  if (!noTrailingSlash) return "/";
  return `${noTrailingSlash}/`;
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
