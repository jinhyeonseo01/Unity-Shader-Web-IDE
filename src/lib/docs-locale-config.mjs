/** @typedef {"ko" | "en" | "zh" | "ja"} DocLocale */

export const LOCALIZED_HOME_LOCALES = ["en", "zh", "ja"];
export const GENERATED_DOC_RUNTIME_LOCALIZED_LOCALES = ["en", "zh", "ja"];

export const DOC_SHELL_FALLBACK_TEXT = {
  ko: {
    importedNoteLabel: "가져온 노트",
    importedParentFallbackLabel: "가져옴",
  },
  en: {
    importedNoteLabel: "Imported Note",
    importedParentFallbackLabel: "Imported",
  },
  zh: {
    importedNoteLabel: "导入笔记",
    importedParentFallbackLabel: "导入",
  },
  ja: {
    importedNoteLabel: "インポートノート",
    importedParentFallbackLabel: "インポート",
  },
};

/**
 * @param {string} locale
 * @returns {locale is DocLocale}
 */
export function isDocLocale(locale) {
  return locale === "ko" || locale === "en" || locale === "zh" || locale === "ja";
}

/**
 * @param {string} locale
 * @returns {boolean}
 */
export function isLocalizedHomeLocale(locale) {
  return LOCALIZED_HOME_LOCALES.includes(locale);
}

/**
 * @param {string} locale
 * @returns {boolean}
 */
export function isGeneratedDocRuntimeLocalizedLocale(locale) {
  return GENERATED_DOC_RUNTIME_LOCALIZED_LOCALES.includes(locale);
}

/**
 * @param {string} locale
 * @returns {{ importedNoteLabel: string, importedParentFallbackLabel: string }}
 */
export function getDocShellFallbackText(locale) {
  if (isDocLocale(locale)) {
    return DOC_SHELL_FALLBACK_TEXT[locale];
  }
  return DOC_SHELL_FALLBACK_TEXT.ko;
}
