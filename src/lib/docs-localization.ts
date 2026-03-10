import { stripDocSourceExtension } from "./doc-source-path.mjs";
import type { DocEntry } from "./docs";
import { getDocShellFallbackText } from "./docs-locale-config.mjs";
import type { Locale } from "./i18n";

export type LocalizedDocSource = {
  title: string;
  description: string;
};

export function localizeDocEntryForLocale(
  doc: DocEntry,
  locale: Locale,
  localizedSource: LocalizedDocSource | null = null,
): DocEntry {
  if (locale === "ko") {
    return doc;
  }

  const localized = localizedSource ?? {
    title: doc.title,
    description: doc.description,
  };
  return {
    ...doc,
    title: toLocalizedShellTitle(localized.title, doc.relativePath, locale),
    description: toLocalizedShellDescription(localized.description),
  };
}

function toLocalizedShellTitle(title: string, relativePath: string, locale: Locale): string {
  const normalizedTitle = normalizeShellText(title);
  if (normalizedTitle && !containsHangul(normalizedTitle)) {
    return normalizedTitle;
  }
  return buildFallbackTitle(relativePath, locale);
}

function toLocalizedShellDescription(description: string): string {
  const normalizedDescription = normalizeShellText(description);
  if (!normalizedDescription || containsHangul(normalizedDescription)) {
    return "";
  }
  return normalizedDescription;
}

function normalizeShellText(value: string): string {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function containsHangul(value: string): boolean {
  return /[\u3131-\u318e\uac00-\ud7a3]/i.test(value);
}

function buildFallbackTitle(relativePath: string, locale: Locale): string {
  const stem = getFallbackTitleStem(relativePath);
  if (containsHangul(stem) || /\s/.test(stem)) {
    const asciiHint = extractAsciiTitleHint(stem);
    if (asciiHint) {
      return asciiHint;
    }
  }

  const chapterMatch = stem.match(/^(\d{2})-(.+)$/);
  const prefix = chapterMatch ? `${chapterMatch[1]}. ` : "";
  const slug = chapterMatch ? chapterMatch[2] : stem;
  const rawWords = slug
    .split(/[-_]+/g)
    .flatMap((part) => splitAsciiTitleToken(part))
    .filter(Boolean);

  if (rawWords.length === 0) {
    return buildImportedFallbackTitle(relativePath, locale);
  }

  const words = rawWords.map((word, index) =>
    formatAsciiFallbackWord(word, index, rawWords.length),
  );
  const candidate = `${prefix}${words.join(" ")}`.trim();
  if (!containsHangul(candidate)) {
    return candidate;
  }
  return buildImportedFallbackTitle(relativePath, locale);
}

function getFallbackTitleStem(relativePath: string): string {
  const normalized = stripDocSourceExtension(String(relativePath || "").replace(/\\/g, "/"));
  const segments = normalized.split("/").filter(Boolean);
  const lastSegment = segments[segments.length - 1] || normalized;
  if (lastSegment.toLowerCase() !== "index") {
    return lastSegment;
  }
  return segments[segments.length - 2] || lastSegment;
}

function splitAsciiTitleToken(token: string): string[] {
  return token
    .replace(/([a-zA-Z])(\d)/g, "$1 $2")
    .replace(/(\d)([a-zA-Z])/g, "$1 $2")
    .split(/\s+/g)
    .filter(Boolean);
}

function extractAsciiTitleHint(input: string): string {
  const asciiOnly = String(input || "")
    .replace(/[\u3131-\u318e\uac00-\ud7a3]+/gi, " ")
    .replace(/[^0-9a-zA-Z/_ -]+/g, " ")
    .replace(/\s+/g, " ")
    .trim();
  if (!asciiOnly) {
    return "";
  }

  const normalized = asciiOnly
    .split(/[\/_ -]+/g)
    .flatMap((part) => splitAsciiTitleToken(part))
    .filter(Boolean);
  if (normalized.length === 0) {
    return "";
  }

  const formatted = normalized.map((word, index) =>
    formatAsciiFallbackWord(word, index, normalized.length),
  );
  const candidate = formatted.join(" ").trim();
  return /[A-Za-z]/.test(candidate) ? candidate : "";
}

function buildImportedFallbackTitle(relativePath: string, locale: Locale): string {
  const normalized = stripDocSourceExtension(String(relativePath || "").replace(/\\/g, "/"));
  const segments = normalized.split("/").filter(Boolean);
  const parentTitle = humanizeAsciiSlug(segments[segments.length - 2] || "imported-note", locale);
  const stem = segments[segments.length - 1] || normalized;
  const trailingNumber = stem.match(/(\d+)/)?.[1] || "";
  const importedNoteLabel = getDocShellFallbackText(locale).importedNoteLabel;
  if (trailingNumber) {
    return `${importedNoteLabel} ${trailingNumber} (${parentTitle})`;
  }
  return `${importedNoteLabel} (${parentTitle})`;
}

function humanizeAsciiSlug(input: string, locale: Locale): string {
  const words = String(input || "")
    .split(/[-_]+/g)
    .flatMap((part) => splitAsciiTitleToken(part))
    .filter(Boolean);
  if (words.length === 0) {
    return getDocShellFallbackText(locale).importedParentFallbackLabel;
  }
  return words.map((word, index) => formatAsciiFallbackWord(word, index, words.length)).join(" ");
}

function formatAsciiFallbackWord(word: string, index: number, total: number): string {
  const lower = word.toLowerCase();
  const abbreviation = ASCII_TITLE_ABBREVIATIONS.get(lower);
  if (abbreviation) {
    return abbreviation;
  }

  if (index > 0 && index < total - 1 && ASCII_TITLE_SMALL_WORDS.has(lower)) {
    return lower;
  }

  return lower.slice(0, 1).toUpperCase() + lower.slice(1);
}

const ASCII_TITLE_ABBREVIATIONS = new Map<string, string>([
  ["2d", "2D"],
  ["3d", "3D"],
  ["cn", "CN"],
  ["fx", "FX"],
  ["gpu", "GPU"],
  ["hlsl", "HLSL"],
  ["id", "ID"],
  ["pbr", "PBR"],
  ["sdf", "SDF"],
  ["srp", "SRP"],
  ["ui", "UI"],
  ["unity", "Unity"],
  ["urp", "URP"],
  ["uv", "UV"],
]);

const ASCII_TITLE_SMALL_WORDS = new Set([
  "a",
  "an",
  "and",
  "as",
  "at",
  "by",
  "for",
  "in",
  "of",
  "on",
  "or",
  "the",
  "to",
  "vs",
  "with",
]);
