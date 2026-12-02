import type { ViewerWorkbenchPage } from "./state/workbench-state";
import { VIEWER_TEXT as EN_TEXT } from "../../i18n/en/ui";
import { VIEWER_TEXT as JA_TEXT } from "../../i18n/ja/ui";
import { VIEWER_TEXT as KO_TEXT } from "../../i18n/ko/ui";
import { VIEWER_TEXT as ZH_CN_TEXT } from "../../i18n/zh-cn/ui";
import type { ViewerTextTable } from "../../i18n/types";
import { fillTextParams } from "../../i18n/text";
import type { ViewerLocale, ViewerTextKey, ViewerTextParams } from "./i18n-types";

export type { ViewerLocale } from "./i18n-types";

const TEXT_BY_LOCALE: Record<ViewerLocale, ViewerTextTable> = {
  ko: KO_TEXT,
  en: EN_TEXT,
  "zh-cn": ZH_CN_TEXT,
  ja: JA_TEXT,
};

export function getViewerText(
  locale: ViewerLocale,
  key: ViewerTextKey,
  params?: ViewerTextParams,
): string {
  return fillTextParams(TEXT_BY_LOCALE[locale]?.[key] || EN_TEXT[key], params);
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
