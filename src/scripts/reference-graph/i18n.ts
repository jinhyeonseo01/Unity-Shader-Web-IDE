import { normalizeLocaleCode, type LocaleCode } from "../../lib/locale-core";
import { GRAPH_TEXT as EN_TEXT } from "../../i18n/en/ui";
import { GRAPH_TEXT as JA_TEXT } from "../../i18n/ja/ui";
import { GRAPH_TEXT as KO_TEXT } from "../../i18n/ko/ui";
import { GRAPH_TEXT as ZH_CN_TEXT } from "../../i18n/zh-cn/ui";
import type { GraphTextKey, GraphTextTable } from "../../i18n/types";
import { fillTextParams, type TextParams } from "../../i18n/text";

export type ReferenceGraphLocale = LocaleCode;

export type RefGraphTextParams = TextParams;

const TEXT_BY_LOCALE: Record<ReferenceGraphLocale, GraphTextTable> = {
  ko: KO_TEXT,
  en: EN_TEXT,
  "zh-cn": ZH_CN_TEXT,
  ja: JA_TEXT,
};

export type ReferenceGraphTextKey = GraphTextKey;

export function parseReferenceGraphLocale(value: unknown): ReferenceGraphLocale {
  return normalizeLocaleCode(value);
}

export function resolveReferenceGraphLocale(root: HTMLElement): ReferenceGraphLocale {
  const explicit = parseReferenceGraphLocale(root.dataset.locale);
  if (root.dataset.locale) return explicit;
  const ideRoot = root.closest<HTMLElement>("[data-ide-locale]");
  if (ideRoot?.dataset.ideLocale) {
    return parseReferenceGraphLocale(ideRoot.dataset.ideLocale);
  }
  return parseReferenceGraphLocale(document.documentElement.lang || "");
}

export function formatReferenceGraphText(
  locale: ReferenceGraphLocale,
  key: ReferenceGraphTextKey,
  params?: RefGraphTextParams,
): string {
  return fillTextParams(TEXT_BY_LOCALE[locale]?.[key] || EN_TEXT[key], params);
}
