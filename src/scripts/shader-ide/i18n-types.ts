import { EN_TEXT } from "./i18n-text-en";

export type ViewerV2Locale = "ko" | "en" | "zh" | "ja";
export type ViewerV2TextKey = keyof typeof EN_TEXT;
export type ViewerV2TextParams = Record<string, string | number>;
