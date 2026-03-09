import type { DocEntry } from "./docs";
import type { Locale } from "./i18n";
import { localizeDocForLocale } from "./generated-doc-localize";

export function localizeDocEntryForLocale(doc: DocEntry, locale: Locale): DocEntry {
  if (locale !== "en") {
    return doc;
  }

  const localized = localizeDocForLocale(doc, locale);
  return {
    ...doc,
    title: toEnglishShellTitle(localized.title, doc.relativePath),
    description: toEnglishShellDescription(localized.description),
    content: localized.content,
  };
}

function toEnglishShellTitle(title: string, relativePath: string): string {
  const normalizedTitle = normalizeEnglishShellText(title);
  if (normalizedTitle && !containsHangul(normalizedTitle)) {
    return normalizedTitle;
  }
  return buildEnglishFallbackTitle(relativePath);
}

function toEnglishShellDescription(description: string): string {
  const normalizedDescription = normalizeEnglishShellText(description);
  if (!normalizedDescription || containsHangul(normalizedDescription)) {
    return "";
  }
  return normalizedDescription;
}

function normalizeEnglishShellText(value: string): string {
  return String(value || "").replace(/\s+/g, " ").trim();
}

function containsHangul(value: string): boolean {
  return /[\u3131-\u318e\uac00-\ud7a3]/i.test(value);
}

function buildEnglishFallbackTitle(relativePath: string): string {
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
    .flatMap((part) => splitEnglishTitleToken(part))
    .filter(Boolean);

  if (rawWords.length === 0) {
    return buildImportedEnglishFallbackTitle(relativePath);
  }

  const words = rawWords.map((word, index) =>
    formatEnglishFallbackWord(word, index, rawWords.length),
  );
  const candidate = `${prefix}${words.join(" ")}`.trim();
  if (!containsHangul(candidate)) {
    return candidate;
  }
  return buildImportedEnglishFallbackTitle(relativePath);
}

function getFallbackTitleStem(relativePath: string): string {
  const normalized = String(relativePath || "").replace(/\\/g, "/").replace(/\.md$/i, "");
  const segments = normalized.split("/").filter(Boolean);
  const lastSegment = segments[segments.length - 1] || normalized;
  if (lastSegment.toLowerCase() !== "index") {
    return lastSegment;
  }
  return segments[segments.length - 2] || lastSegment;
}

function splitEnglishTitleToken(token: string): string[] {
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
    .flatMap((part) => splitEnglishTitleToken(part))
    .filter(Boolean);
  if (normalized.length === 0) {
    return "";
  }

  const formatted = normalized.map((word, index) =>
    formatEnglishFallbackWord(word, index, normalized.length),
  );
  const candidate = formatted.join(" ").trim();
  return /[A-Za-z]/.test(candidate) ? candidate : "";
}

function buildImportedEnglishFallbackTitle(relativePath: string): string {
  const normalized = String(relativePath || "").replace(/\\/g, "/").replace(/\.md$/i, "");
  const segments = normalized.split("/").filter(Boolean);
  const parentTitle = humanizeAsciiSlug(segments[segments.length - 2] || "imported-note");
  const stem = segments[segments.length - 1] || normalized;
  const trailingNumber = stem.match(/(\d+)/)?.[1] || "";
  if (trailingNumber) {
    return `Imported Note ${trailingNumber} (${parentTitle})`;
  }
  return `Imported Note (${parentTitle})`;
}

function humanizeAsciiSlug(input: string): string {
  const words = String(input || "")
    .split(/[-_]+/g)
    .flatMap((part) => splitEnglishTitleToken(part))
    .filter(Boolean);
  if (words.length === 0) {
    return "Imported";
  }
  return words.map((word, index) => formatEnglishFallbackWord(word, index, words.length)).join(" ");
}

function formatEnglishFallbackWord(word: string, index: number, total: number): string {
  const lower = word.toLowerCase();
  const abbreviation = EN_TITLE_ABBREVIATIONS.get(lower);
  if (abbreviation) {
    return abbreviation;
  }

  if (index > 0 && index < total - 1 && EN_TITLE_SMALL_WORDS.has(lower)) {
    return lower;
  }

  return lower.slice(0, 1).toUpperCase() + lower.slice(1);
}

const EN_TITLE_ABBREVIATIONS = new Map<string, string>([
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

const EN_TITLE_SMALL_WORDS = new Set([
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
