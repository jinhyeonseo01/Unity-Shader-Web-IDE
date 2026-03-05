import {
  getHtmlLangByLocale,
  getOgLocaleByLocale,
  normalizeSeoPath as normalizeSeoPathBase,
  toAbsoluteSeoUrl as toAbsoluteSeoUrlBase,
  type SeoPathKind,
} from "./seo";

export type IdeLocale = "ko" | "en" | "zh" | "ja";
export type IdeWorkbenchPage = "code" | "edit" | "index" | "graph" | "docs";

type IdePageRouteMap = Record<IdeLocale, Record<IdeWorkbenchPage, string>>;

export const IDE_LOCALE_ORDER: IdeLocale[] = ["ko", "en", "zh", "ja"];
export const IDE_DEFAULT_LOCALE: IdeLocale = "ko";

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

export function buildIdeRootDataset(locale: IdeLocale, workbenchPage: IdeWorkbenchPage): IdeRootDataset {
  return {
    locale,
    workbenchPage,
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
