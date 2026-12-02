// Shapes of the per-locale translation files (src/i18n/<code>/). English is the
// complete table and defines the keys; every other locale may leave keys out
// and falls back to English (plan §9 R9).
import type { VIEWER_TEXT } from "./en/ui";

export type ViewerTextKey = keyof typeof VIEWER_TEXT;
export type ViewerTextTable = Partial<Record<ViewerTextKey, string>>;
