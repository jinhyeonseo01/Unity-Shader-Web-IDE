import type { LocaleCode } from "../../lib/locale-core";
import { EN_TEXT } from "./i18n-text-en";

export type ViewerLocale = LocaleCode;
export type ViewerTextKey = keyof typeof EN_TEXT;
export type ViewerTextParams = Record<string, string | number>;
