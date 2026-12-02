import type { ViewerWorkbenchPage } from "./state/workbench-state";
import { EN_TEXT } from "./i18n-text-en";
import { JA_TEXT } from "./i18n-text-ja";
import { KO_TEXT } from "./i18n-text-ko";
import type { ViewerLocale, ViewerTextKey, ViewerTextParams } from "./i18n-types";
import { ZH_TEXT } from "./i18n-text-zh";

export type { ViewerLocale } from "./i18n-types";

const TEXT_BY_LOCALE: Record<ViewerLocale, Record<ViewerTextKey, string>> = {
  en: EN_TEXT,
  ko: KO_TEXT,
  "zh-cn": ZH_TEXT,
  ja: JA_TEXT,
};

export function getViewerText(
  locale: ViewerLocale,
  key: ViewerTextKey,
  params?: ViewerTextParams,
): string {
  const template = TEXT_BY_LOCALE[locale]?.[key] || EN_TEXT[key];
  if (!params) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, token: string) => {
    const value = params[token];
    return value === undefined || value === null ? "" : String(value);
  });
}

export function getViewerWorkbenchPages(locale: ViewerLocale): ViewerWorkbenchPage[] {
  return [
    {
      pageId: "code",
      label: getViewerText(locale, "workbench.code.label"),
      description: getViewerText(locale, "workbench.code.description"),
    },
    {
      pageId: "edit",
      label: getViewerText(locale, "workbench.edit.label"),
      description: getViewerText(locale, "workbench.edit.description"),
    },
    {
      pageId: "index",
      label: getViewerText(locale, "workbench.index.label"),
      description: getViewerText(locale, "workbench.index.description"),
    },
    {
      pageId: "graph",
      label: getViewerText(locale, "workbench.graph.label"),
      description: getViewerText(locale, "workbench.graph.description"),
    },
    {
      pageId: "docs",
      label: getViewerText(locale, "workbench.docs.label"),
      description: getViewerText(locale, "workbench.docs.description"),
    },
  ];
}
