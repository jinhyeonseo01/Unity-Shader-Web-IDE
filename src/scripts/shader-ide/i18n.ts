import type { ViewerV2WorkbenchPage } from "./state/workbench-state";
import { EN_TEXT } from "./i18n-text-en";
import { JA_TEXT } from "./i18n-text-ja";
import { KO_TEXT } from "./i18n-text-ko";
import type { ViewerV2Locale, ViewerV2TextKey, ViewerV2TextParams } from "./i18n-types";
import { ZH_TEXT } from "./i18n-text-zh";

export type { ViewerV2Locale } from "./i18n-types";

const TEXT_BY_LOCALE: Record<ViewerV2Locale, Record<ViewerV2TextKey, string>> = {
  en: EN_TEXT,
  ko: KO_TEXT,
  zh: ZH_TEXT,
  ja: JA_TEXT,
};

export function getViewerV2Text(
  locale: ViewerV2Locale,
  key: ViewerV2TextKey,
  params?: ViewerV2TextParams,
): string {
  const template = TEXT_BY_LOCALE[locale]?.[key] || EN_TEXT[key];
  if (!params) return template;
  return template.replace(/\{([a-zA-Z0-9_]+)\}/g, (_, token: string) => {
    const value = params[token];
    return value === undefined || value === null ? "" : String(value);
  });
}

export function getViewerV2WorkbenchPages(locale: ViewerV2Locale): ViewerV2WorkbenchPage[] {
  return [
    {
      pageId: "code",
      label: getViewerV2Text(locale, "workbench.code.label"),
      description: getViewerV2Text(locale, "workbench.code.description"),
    },
    {
      pageId: "edit",
      label: getViewerV2Text(locale, "workbench.edit.label"),
      description: getViewerV2Text(locale, "workbench.edit.description"),
    },
    {
      pageId: "index",
      label: getViewerV2Text(locale, "workbench.index.label"),
      description: getViewerV2Text(locale, "workbench.index.description"),
    },
    {
      pageId: "graph",
      label: getViewerV2Text(locale, "workbench.graph.label"),
      description: getViewerV2Text(locale, "workbench.graph.description"),
    },
    {
      pageId: "docs",
      label: getViewerV2Text(locale, "workbench.docs.label"),
      description: getViewerV2Text(locale, "workbench.docs.description"),
    },
  ];
}
