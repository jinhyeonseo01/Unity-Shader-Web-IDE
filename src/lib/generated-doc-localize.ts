import fs from "node:fs";
import path from "node:path";
import matter from "gray-matter";
import type { DocEntry } from "./docs";
import type { Locale } from "./i18n";
import { isGeneratedDocRuntimeLocalizedLocale } from "./docs-locale-config.mjs";
import { getGeneratedDocLocalizationGroups } from "./generated-doc-localization-data.mjs";

type LocalizedDocPayload = {
  title: string;
  description: string;
  content: string;
};

export function localizeDocForLocale(doc: DocEntry, locale: Locale): LocalizedDocPayload {
  const base: LocalizedDocPayload = {
    title: doc.title,
    description: doc.description,
    content: doc.content,
  };

  if (locale === "ko") return base;

  const override = tryLoadLocaleOverride(doc.relativePath, locale);
  if (override) return override;

  if (!doc.relativePath.startsWith("generated/") || !isGeneratedDocRuntimeLocalizedLocale(locale)) {
    return base;
  }

  return {
    title: translateGeneratedText(base.title, locale),
    description: translateGeneratedText(base.description, locale),
    content: translateGeneratedText(base.content, locale),
  };
}

function tryLoadLocaleOverride(relativePath: string, locale: Locale): LocalizedDocPayload | null {
  const normalized = String(relativePath || "").replace(/\\/g, "/").trim();
  if (!normalized) return null;

  const overridePath = path.join(process.cwd(), "book", "i18n", locale, ...normalized.split("/"));
  if (!fs.existsSync(overridePath)) return null;

  const raw = fs.readFileSync(overridePath, "utf8");
  const parsed = matter(raw);
  const content = String(parsed.content || "");
  const title = readTitle(parsed.data?.title, content, normalized);
  const description = readDescription(parsed.data?.description);

  return { title, description, content };
}

function readTitle(frontmatterTitle: unknown, markdownBody: string, relativePath: string): string {
  if (typeof frontmatterTitle === "string" && frontmatterTitle.trim()) {
    return frontmatterTitle.trim();
  }

  const headingMatch = String(markdownBody || "").match(/^#\s+(.+)$/m);
  if (headingMatch && headingMatch[1].trim()) {
    return headingMatch[1].trim();
  }

  return path.basename(relativePath, ".md");
}

function readDescription(frontmatterDescription: unknown): string {
  if (typeof frontmatterDescription === "string") {
    return frontmatterDescription.trim();
  }
  return "";
}

function translateGeneratedText(input: string, locale: Locale): string {
  const groups = getGeneratedDocLocalizationGroups(locale);
  if (groups.length === 0) {
    return input;
  }

  let output = input;
  for (const group of groups) {
    for (const [pattern, next] of group.rules) {
      output = output.replace(pattern, next);
    }
  }

  return output;
}
