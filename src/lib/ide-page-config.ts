export type IdeLocale = "ko" | "en";
export type IdeWorkbenchPage = "code" | "edit" | "index" | "graph" | "docs";

type IdePageRouteMap = Record<IdeLocale, Record<IdeWorkbenchPage, string>>;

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
};

export function getIdePageRoute(locale: IdeLocale, page: IdeWorkbenchPage): string {
  return IDE_PAGE_ROUTES[locale][page];
}

export function getAlternateLocale(locale: IdeLocale): IdeLocale {
  return locale === "en" ? "ko" : "en";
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
  };
}

export function normalizeSeoPath(pathname: string): string {
  const normalized = String(pathname || "/").trim();
  if (!normalized || normalized === "/") return "/";
  return `${normalized.replace(/\/+$/, "")}/`;
}

export function toAbsoluteSeoUrl(pathname: string, astroSite: URL | undefined, astroUrl: URL): string {
  const normalizedPath = normalizeSeoPath(pathname);
  return astroSite
    ? new URL(normalizedPath, astroSite).toString()
    : new URL(normalizedPath, astroUrl).toString();
}
