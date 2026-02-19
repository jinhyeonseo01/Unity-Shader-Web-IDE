import { trimSlashes } from "./path-utils";
import fs from "node:fs";
import path from "node:path";

export type Locale = "ko" | "en";

export const DEFAULT_LOCALE: Locale = "ko";
export const SUPPORTED_LOCALES: Locale[] = ["ko", "en"];

export function normalizeLocale(value: string | null | undefined): Locale {
  const normalized = String(value || "").trim().toLowerCase();
  return normalized === "en" ? "en" : "ko";
}

export function withLocalePrefix(routePath: string, locale: Locale): string {
  const normalized = normalizeRoutePath(routePath);
  if (locale === "ko") return normalized;
  if (normalized === "/") return "/en/";
  return `/en${normalized}`;
}

export function stripLocalePrefixFromRoute(routePath: string): {
  locale: Locale;
  routePath: string;
} {
  const normalized = normalizeRoutePath(routePath);
  if (normalized === "/en" || normalized === "/en/") {
    return { locale: "en", routePath: "/" };
  }
  if (normalized.startsWith("/en/")) {
    const stripped = normalized.slice("/en".length);
    return { locale: "en", routePath: normalizeRoutePath(stripped) };
  }
  return { locale: "ko", routePath: normalized };
}

export function isEnglishContentAvailable(relativePath: string): boolean {
  const normalized = String(relativePath || "").replace(/\\/g, "/").trim();
  if (!normalized) return false;

  // Generated docs currently ship with runtime localization (and may later gain overrides).
  if (normalized.startsWith("generated/")) return true;

  const overridePath = path.join(process.cwd(), "book", "i18n", "en", ...normalized.split("/"));
  return fs.existsSync(overridePath);
}

function normalizeRoutePath(routePath: string): string {
  const raw = String(routePath || "").trim();
  if (!raw || raw === "/") return "/";
  const normalized = `/${trimSlashes(raw)}`;
  if (normalized.endsWith("/index")) {
    return `${normalized.slice(0, -"/index".length)}/`;
  }
  return normalized;
}
