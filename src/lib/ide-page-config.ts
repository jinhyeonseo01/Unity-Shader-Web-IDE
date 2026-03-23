import {
  getHtmlLangByLocale,
  getOgLocaleByLocale,
  normalizeSeoPath as normalizeSeoPathBase,
  toAbsoluteSeoUrl as toAbsoluteSeoUrlBase,
  type SeoPathKind,
} from "./seo";

export type IdeLocale = "ko" | "en" | "zh" | "ja";
export type IdeWorkbenchPage = "code" | "edit" | "index" | "graph" | "docs";
export type IdeEmbedSurface = "none" | "code";
export type IdeEmbedMode = "readonly" | "editable";
export type IdeEmbedLineRange = {
  startLine: number;
  endLine: number;
};
export type IdeEmbedState = {
  surface: IdeEmbedSurface;
  mode: IdeEmbedMode;
};

type SearchParamsLike = {
  get: (name: string) => string | null;
};

type IdePageRouteMap = Record<IdeLocale, Record<IdeWorkbenchPage, string>>;

export const IDE_LOCALE_ORDER: IdeLocale[] = ["ko", "en", "zh", "ja"];
export const IDE_DEFAULT_LOCALE: IdeLocale = "ko";
export const IDE_EMBED_SURFACE_QUERY_PARAM = "embed";
export const IDE_EMBED_MODE_QUERY_PARAM = "embedMode";
export const IDE_EMBED_START_LINE_QUERY_PARAM = "startLine";
export const IDE_EMBED_END_LINE_QUERY_PARAM = "endLine";

// Keep IDE top-nav routing in one place so every locale/page stays in sync.
export const IDE_PAGE_ROUTES: IdePageRouteMap = {
  ko: {
    code: "/ide/",
    edit: "/ide/workspaces/",
    index: "/ide/index/",
    graph: "/ide/graph/",
    docs: "/ide/docs/",
  },
  en: {
    code: "/en/ide/",
    edit: "/en/ide/workspaces/",
    index: "/en/ide/index/",
    graph: "/en/ide/graph/",
    docs: "/en/ide/docs/",
  },
  zh: {
    code: "/zh/ide/",
    edit: "/zh/ide/workspaces/",
    index: "/zh/ide/index/",
    graph: "/zh/ide/graph/",
    docs: "/zh/ide/docs/",
  },
  ja: {
    code: "/ja/ide/",
    edit: "/ja/ide/workspaces/",
    index: "/ja/ide/index/",
    graph: "/ja/ide/graph/",
    docs: "/ja/ide/docs/",
  },
};

export type IdeRootDataset = {
  locale: IdeLocale;
  workbenchPage: IdeWorkbenchPage;
  embedSurface: IdeEmbedSurface;
  embedMode: IdeEmbedMode;
  routeKoCode: string;
  routeKoEdit: string;
  routeKoIndex: string;
  routeKoGraph: string;
  routeKoDocs: string;
  routeEnCode: string;
  routeEnEdit: string;
  routeEnIndex: string;
  routeEnGraph: string;
  routeEnDocs: string;
  routeZhCode: string;
  routeZhEdit: string;
  routeZhIndex: string;
  routeZhGraph: string;
  routeZhDocs: string;
  routeJaCode: string;
  routeJaEdit: string;
  routeJaIndex: string;
  routeJaGraph: string;
  routeJaDocs: string;
};

export function getIdePageRoute(locale: IdeLocale, page: IdeWorkbenchPage): string {
  return IDE_PAGE_ROUTES[locale][page];
}

export function getAlternateLocales(locale: IdeLocale): IdeLocale[] {
  return IDE_LOCALE_ORDER.filter((item) => item !== locale);
}

export function getIdeHtmlLang(locale: IdeLocale): string {
  return getHtmlLangByLocale(locale);
}

export function getIdeOgLocale(locale: IdeLocale): string {
  return getOgLocaleByLocale(locale);
}

export function normalizeIdeEmbedSurface(value: string | null | undefined): IdeEmbedSurface {
  return value === "code" ? "code" : "none";
}

export function normalizeIdeEmbedMode(value: string | null | undefined): IdeEmbedMode {
  return value === "editable" ? "editable" : "readonly";
}

function parsePositiveInt(value: string | null | undefined): number | null {
  const parsed = Number.parseInt(String(value || "").trim(), 10);
  if (!Number.isFinite(parsed) || parsed < 1) return null;
  return parsed;
}

export function normalizeIdeEmbedLineRange(
  startValue: string | null | undefined,
  endValue: string | null | undefined,
): IdeEmbedLineRange | null {
  const startLine = parsePositiveInt(startValue);
  const endLine = parsePositiveInt(endValue);
  if (!startLine || !endLine) return null;
  return {
    startLine: Math.min(startLine, endLine),
    endLine: Math.max(startLine, endLine),
  };
}

export function resolveIdeEmbedState(
  workbenchPage: IdeWorkbenchPage,
  searchParams: SearchParamsLike,
): IdeEmbedState {
  const requestedSurface = normalizeIdeEmbedSurface(searchParams.get(IDE_EMBED_SURFACE_QUERY_PARAM));
  if (requestedSurface !== "code") {
    return { surface: "none", mode: "readonly" };
  }
  if (workbenchPage !== "code" && workbenchPage !== "edit") {
    return { surface: "none", mode: "readonly" };
  }
  const requestedMode = normalizeIdeEmbedMode(searchParams.get(IDE_EMBED_MODE_QUERY_PARAM));
  return {
    surface: "code",
    mode: workbenchPage === "edit" ? requestedMode : "readonly",
  };
}

export function buildIdeRootDataset(
  locale: IdeLocale,
  workbenchPage: IdeWorkbenchPage,
  embedState: IdeEmbedState = { surface: "none", mode: "readonly" },
): IdeRootDataset {
  return {
    locale,
    workbenchPage,
    embedSurface: embedState.surface,
    embedMode: embedState.mode,
    routeKoCode: IDE_PAGE_ROUTES.ko.code,
    routeKoEdit: IDE_PAGE_ROUTES.ko.edit,
    routeKoIndex: IDE_PAGE_ROUTES.ko.index,
    routeKoGraph: IDE_PAGE_ROUTES.ko.graph,
    routeKoDocs: IDE_PAGE_ROUTES.ko.docs,
    routeEnCode: IDE_PAGE_ROUTES.en.code,
    routeEnEdit: IDE_PAGE_ROUTES.en.edit,
    routeEnIndex: IDE_PAGE_ROUTES.en.index,
    routeEnGraph: IDE_PAGE_ROUTES.en.graph,
    routeEnDocs: IDE_PAGE_ROUTES.en.docs,
    routeZhCode: IDE_PAGE_ROUTES.zh.code,
    routeZhEdit: IDE_PAGE_ROUTES.zh.edit,
    routeZhIndex: IDE_PAGE_ROUTES.zh.index,
    routeZhGraph: IDE_PAGE_ROUTES.zh.graph,
    routeZhDocs: IDE_PAGE_ROUTES.zh.docs,
    routeJaCode: IDE_PAGE_ROUTES.ja.code,
    routeJaEdit: IDE_PAGE_ROUTES.ja.edit,
    routeJaIndex: IDE_PAGE_ROUTES.ja.index,
    routeJaGraph: IDE_PAGE_ROUTES.ja.graph,
    routeJaDocs: IDE_PAGE_ROUTES.ja.docs,
  };
}

export function normalizeSeoPath(pathname: string): string {
  return normalizeSeoPathBase(pathname);
}

export function toAbsoluteSeoUrl(
  pathname: string,
  astroSite: URL | undefined,
  astroUrl: URL,
  kind: SeoPathKind = "route",
): string {
  return toAbsoluteSeoUrlBase(pathname, astroSite, astroUrl, kind);
}
