export const IDE_DEFAULT_LOCALE = "ko";
export const IDE_LOCALE_ORDER = ["ko", "en", "zh", "ja"];

// Single source of truth for IDE top-level route families.
export const IDE_PAGE_ROUTES = {
  ko: {
    code: "/",
    edit: "/ide/workspaces/",
    index: "/ide/index/",
    graph: "/ide/graph/",
    docs: "/ide/docs/",
  },
  en: {
    code: "/en/",
    edit: "/en/ide/workspaces/",
    index: "/en/ide/index/",
    graph: "/en/ide/graph/",
    docs: "/en/ide/docs/",
  },
  zh: {
    code: "/zh/",
    edit: "/zh/ide/workspaces/",
    index: "/zh/ide/index/",
    graph: "/zh/ide/graph/",
    docs: "/zh/ide/docs/",
  },
  ja: {
    code: "/ja/",
    edit: "/ja/ide/workspaces/",
    index: "/ja/ide/index/",
    graph: "/ja/ide/graph/",
    docs: "/ja/ide/docs/",
  },
};
