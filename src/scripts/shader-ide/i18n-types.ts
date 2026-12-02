import { EN_TEXT } from "./i18n-text-en";

export type ViewerLocale = "ko" | "en" | "zh" | "ja";
export type ViewerTextKey = keyof typeof EN_TEXT;
export type ViewerTextParams = Record<string, string | number>;
