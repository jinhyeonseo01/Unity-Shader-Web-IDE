import fs from "node:fs";
import path from "node:path";
import {
  IDE_PAGE_ROUTES,
  INDEXABLE_HOME_LOCALES,
  SUPPORTED_SEO_LOCALES,
  getDocsRouteEntries,
  getRemovedLegacyRoutePaths,
  getRequiredSitemapRoutePaths,
  getSeoRoutePolicy,
  normalizeExactRoutePath,
  normalizeRoutePath,
} from "../_lib/seo-route-policy.mjs";
import { toIdeFileRoutePath } from "../../src/lib/ide-file-routes.mjs";

const repoRoot = process.cwd();
const distRoot = path.join(repoRoot, "dist");
const pagefindRoot = path.join(distRoot, "pagefind");
const publicSurfaceFiles = [
  path.join(repoRoot, "README.md"),
];
const publicSurfaceRoots = [
  path.join(repoRoot, "docs", "specs"),
  path.join(repoRoot, "docs", "runbooks"),
];
const LEGACY_ROUTE_PATTERN = /(^|[\s`(,:])\/(?:en\/)?viewer(?:-v2)?\/?(?=[\s`),.:]|$)/m;

function pathExists(targetPath) {
  return fs.existsSync(targetPath);
}

function collectFiles(rootDir, predicate) {
  if (!pathExists(rootDir)) return [];
  const out = [];
  const stack = [rootDir];
  while (stack.length > 0) {
    const current = stack.pop();
    const entries = fs.readdirSync(current, { withFileTypes: true });
    entries.sort((a, b) => a.name.localeCompare(b.name, "en", { numeric: true, sensitivity: "base" }));
    for (const entry of entries) {
      const absolutePath = path.join(current, entry.name);
      if (entry.isDirectory()) {
        stack.push(absolutePath);
        continue;
      }
      if (entry.isFile() && predicate(absolutePath)) {
        out.push(absolutePath);
      }
    }
  }
  return out.sort((a, b) => a.localeCompare(b, "en", { numeric: true, sensitivity: "base" }));
}

function collectSitemapUrls() {
  if (!pathExists(distRoot)) {
    throw new Error("dist directory is missing. Run `pnpm build` first.");
  }

  const sitemapFiles = fs
    .readdirSync(distRoot, { withFileTypes: true })
    .filter((entry) => entry.isFile() && /^sitemap-\d+\.xml$/i.test(entry.name))
    .map((entry) => path.join(distRoot, entry.name))
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true, sensitivity: "base" }));

  if (sitemapFiles.length === 0) {
    throw new Error("No `dist/sitemap-*.xml` files found. Run `pnpm build` first.");
  }

  const urls = [];
  const seen = new Set();
  for (const sitemapPath of sitemapFiles) {
    const source = fs.readFileSync(sitemapPath, "utf8");
    const matches = source.matchAll(/<loc>([^<]+)<\/loc>/g);
    for (const match of matches) {
      const url = match[1].trim();
      if (!url || seen.has(url)) continue;
      seen.add(url);
      urls.push(url);
    }
  }
  return urls;
}

function collectExpectedIdeFileRoutePaths() {
  const generatedRoot = path.join(repoRoot, "book", "public", "generated");
  if (!pathExists(generatedRoot)) return [];
  const versionDirs = fs
    .readdirSync(generatedRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && /^urp-/i.test(entry.name))
    .map((entry) => entry.name)
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true, sensitivity: "base" }));
  const versionDir = versionDirs.findLast((entry) =>
    pathExists(path.join(generatedRoot, entry, "viewer-v2", "manifest.json")),
  );
  if (!versionDir) return [];
  const manifestPath = path.join(generatedRoot, versionDir, "viewer-v2", "manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const files = Array.isArray(manifest.files) ? manifest.files : [];
  return files
    .map((entry) => typeof entry.fileId === "string" ? toIdeFileRoutePath(entry.fileId) : "")
    .filter((routePath) => routePath.length > 0)
    .sort((a, b) => a.localeCompare(b, "en", { numeric: true, sensitivity: "base" }));
}

function resolveBuiltHtmlPath(pathname) {
  const normalizedPath = normalizeExactRoutePath(pathname);
  const trimmedPath = normalizedPath.replace(/^\/+/, "").replace(/\/+$/, "");
  if (!trimmedPath) {
    return path.join(distRoot, "index.html");
  }

  const directoryIndexPath = path.join(distRoot, ...trimmedPath.split("/"), "index.html");
  if (pathExists(directoryIndexPath)) {
    return directoryIndexPath;
  }

  return path.join(distRoot, `${trimmedPath}.html`);
}

function readRobotsMeta(htmlSource) {
  const match = htmlSource.match(/<meta[^>]+name=["']robots["'][^>]+content=["']([^"']+)["'][^>]*>/i);
  return match?.[1]?.trim() || "";
}

function readCanonicalHref(htmlSource) {
  const match = htmlSource.match(/<link[^>]+rel=["']canonical["'][^>]+href=["']([^"']+)["'][^>]*>/i);
  return match?.[1]?.trim() || "";
}

function hasPagefindBodyMarker(htmlSource) {
  return /data-pagefind-body(?:=(?:""|"true"|true))?/i.test(htmlSource);
}

function hasPagefindIgnoreAll(htmlSource) {
  return /data-pagefind-ignore=["']all["']/i.test(htmlSource);
}

function readTitleText(htmlSource) {
  const match = htmlSource.match(/<title>([\s\S]*?)<\/title>/i);
  return stripHtmlToText(match?.[1] || "");
}

function readMetaDescription(htmlSource) {
  const match = htmlSource.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["'][^>]*>/i);
  return stripHtmlToText(match?.[1] || "");
}

function hasMetaNameContent(htmlSource, metaName) {
  const pattern = new RegExp(
    `<meta[^>]+name=["']${escapeRegExp(metaName)}["'][^>]+content=["']([^"']+)["'][^>]*>`,
    "i",
  );
  return Boolean(htmlSource.match(pattern)?.[1]?.trim());
}

function hasMetaPropertyContent(htmlSource, propertyName) {
  const pattern = new RegExp(
    `<meta[^>]+property=["']${escapeRegExp(propertyName)}["'][^>]+content=["']([^"']+)["'][^>]*>`,
    "i",
  );
  return Boolean(htmlSource.match(pattern)?.[1]?.trim());
}

function readFirstTagText(htmlSource, tagName) {
  const match = htmlSource.match(new RegExp(`<${tagName}[^>]*>([\\s\\S]*?)<\\/${tagName}>`, "i"));
  return stripHtmlToText(match?.[1] || "");
}

function countTagOccurrences(htmlSource, tagName) {
  const matches = htmlSource.match(new RegExp(`<${tagName}\\b`, "gi"));
  return matches ? matches.length : 0;
}

function hasJsonLdType(htmlSource, typeName) {
  const pattern = new RegExp(`"@type"\\s*:\\s*"${typeName}"`, "i");
  return pattern.test(htmlSource);
}

function findMarkerIndex(htmlSource, marker) {
  return htmlSource.indexOf(marker);
}

function extractDocsSidebarShell(htmlSource) {
  const match = htmlSource.match(
    /<div[^>]*data-docs-sidebar-column[^>]*>[\s\S]*?<\/aside>/i,
  );
  return match?.[0] || "";
}

function extractIdeSeoShellFragment(htmlSource) {
  const markerIndex = findMarkerIndex(htmlSource, "data-ide-seo-scaffold");
  if (markerIndex < 0) {
    return "";
  }

  const noscriptIndex = htmlSource.indexOf("<noscript", markerIndex);
  if (noscriptIndex < 0) {
    return htmlSource.slice(markerIndex);
  }

  return htmlSource.slice(markerIndex, noscriptIndex);
}

function stripHtmlToText(htmlSource) {
  return String(htmlSource || "")
    .replace(/<script[\s\S]*?<\/script>/gi, " ")
    .replace(/<style[\s\S]*?<\/style>/gi, " ")
    .replace(/<[^>]+>/g, " ")
    .replace(/&[a-z0-9#]+;/gi, " ")
    .replace(/\s+/g, " ")
    .trim();
}

function escapeRegExp(value) {
  return String(value).replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function containsHangul(text) {
  return /[\u3131-\u318e\uac00-\ud7a3]/i.test(text);
}

function checkLocalizedTitleAndHeading(pathname, htmlSource, locale, errors) {
  if (locale === "ko") {
    return;
  }

  const pageTitle = readTitleText(htmlSource);
  if (!pageTitle) {
    errors.push(`missing page title text on localized docs/home route: ${pathname}`);
  } else if (containsHangul(pageTitle)) {
    errors.push(`localized docs/home page title still contains Hangul: ${pathname}`);
  }

  const primaryHeading = readFirstTagText(htmlSource, "h1");
  if (!primaryHeading) {
    errors.push(`missing primary heading text on localized docs/home route: ${pathname}`);
  } else if (containsHangul(primaryHeading)) {
    errors.push(`localized docs/home primary heading still contains Hangul: ${pathname}`);
  }
}

function checkIdeSeoShell(pathname, htmlSource, workbenchPage, errors) {
  if (!htmlSource.includes("data-ide-seo-shell")) {
    errors.push(`missing IDE SEO shell marker: ${pathname}`);
  }
  if (!htmlSource.includes("data-shader-viewer-v2-root")) {
    errors.push(`missing IDE app root marker: ${pathname}`);
  }
  if (!hasJsonLdType(htmlSource, "BreadcrumbList")) {
    errors.push(`missing BreadcrumbList structured data on IDE route: ${pathname}`);
  }
  if (workbenchPage === "code") {
    if (!hasJsonLdType(htmlSource, "WebApplication")) {
      errors.push(`missing WebApplication structured data: ${pathname}`);
    }
  } else if (!hasJsonLdType(htmlSource, "WebPage")) {
    errors.push(`missing WebPage structured data on IDE utility route: ${pathname}`);
  }
  if (!hasPagefindIgnoreAll(htmlSource)) {
    errors.push(`IDE route must opt out of pagefind indexing: ${pathname}`);
  }
  const h1Count = countTagOccurrences(htmlSource, "h1");
  if (h1Count !== 1) {
    errors.push(`expected exactly one h1 on IDE route: ${pathname} (${h1Count})`);
  }

  const seoShell = extractIdeSeoShellFragment(htmlSource);
  if (!seoShell) {
    errors.push(`failed to extract IDE SEO shell fragment: ${pathname}`);
    return;
  }

  if (!/data-ide-seo-scaffold[^>]*aria-hidden=["']true["']/i.test(seoShell)) {
    errors.push(`IDE SEO shell must stay aria-hidden for assistive tech: ${pathname}`);
  }

  for (const marker of [
    "data-ide-seo-summary",
    "data-ide-seo-features",
    "data-ide-seo-representative-files",
    "data-ide-seo-support-links",
    "data-ide-seo-route-links",
  ]) {
    if (!seoShell.includes(marker)) {
      errors.push(`missing IDE SEO shell section marker ${marker}: ${pathname}`);
    }
  }

  const seoShellText = stripHtmlToText(seoShell);
  for (const snippet of ["Lit.shader", "Common.hlsl", "UberPost.shader"]) {
    if (!seoShellText.includes(snippet)) {
      errors.push(`IDE SEO shell is missing representative file text ${snippet}: ${pathname}`);
    }
  }
}

function checkIdeFileSeoShell(pathname, htmlSource, errors) {
  checkIdeSeoShell(pathname, htmlSource, "code", errors);
  if (!htmlSource.includes("data-ide-file-source-index")) {
    errors.push(`missing crawlable IDE file source section: ${pathname}`);
  }
  if (!htmlSource.includes("data-ide-file-source-code")) {
    errors.push(`missing crawlable IDE file code block: ${pathname}`);
  }
  if (!/data-initial-auto-open=["']true["']/i.test(htmlSource)) {
    errors.push(`IDE file route must auto-open its file tab: ${pathname}`);
  }
  if (!hasJsonLdType(htmlSource, "SoftwareSourceCode")) {
    errors.push(`missing SoftwareSourceCode structured data on IDE file route: ${pathname}`);
  }
  const sourceMarkerIndex = htmlSource.indexOf("data-ide-file-source-code");
  const sourceFragment = sourceMarkerIndex >= 0
    ? stripHtmlToText(htmlSource.slice(sourceMarkerIndex, sourceMarkerIndex + 5000))
    : "";
  if (sourceFragment.length < 120) {
    errors.push(`IDE file route source text is too short to be indexable: ${pathname}`);
  }
}

function checkDocsLayoutSeoShell(pathname, htmlSource, locale, errors) {
  const mainIndex = findMarkerIndex(htmlSource, "data-docs-main");
  if (mainIndex < 0) {
    errors.push(`missing docs main marker: ${pathname}`);
  }

  const sidebarIndex = findMarkerIndex(htmlSource, "data-docs-sidebar-column");
  if (sidebarIndex < 0) {
    errors.push(`missing docs sidebar marker: ${pathname}`);
  }

  if (mainIndex >= 0 && sidebarIndex >= 0 && mainIndex > sidebarIndex) {
    errors.push(`docs main content appears after sidebar shell: ${pathname}`);
  }

  const h1Count = countTagOccurrences(htmlSource, "h1");
  if (h1Count !== 1) {
    errors.push(`expected exactly one h1 on docs/home route: ${pathname} (${h1Count})`);
  }

  checkLocalizedTitleAndHeading(pathname, htmlSource, locale, errors);

  if (locale !== "ko") {
    const sidebarShell = stripHtmlToText(extractDocsSidebarShell(htmlSource));
    if (!sidebarShell) {
      errors.push(`failed to extract docs sidebar shell: ${pathname}`);
    } else if (containsHangul(sidebarShell)) {
      errors.push(`localized docs sidebar shell still contains Hangul: ${pathname}`);
    }
  }
}

function checkHomeLayoutSeoShell(pathname, htmlSource, locale, errors) {
  const h1Count = countTagOccurrences(htmlSource, "h1");
  if (h1Count !== 1) {
    errors.push(`expected exactly one h1 on docs/home route: ${pathname} (${h1Count})`);
  }

  checkLocalizedTitleAndHeading(pathname, htmlSource, locale, errors);
}

function checkHomeIdeEmphasis(pathname, htmlSource, errors) {
  if (!htmlSource.includes("data-home-entry-gateway")) {
    errors.push(`missing homepage IDE entry gateway: ${pathname}`);
  }
  if (!htmlSource.includes("data-home-primary-ide-link")) {
    errors.push(`missing homepage primary IDE CTA: ${pathname}`);
  }
}

function checkHomeSeoCopy(pathname, htmlSource, errors) {
  const titleText = readTitleText(htmlSource);
  const headingText = readFirstTagText(htmlSource, "h1");
  const descriptionText = readMetaDescription(htmlSource);

  if (!/Unity Web Shader IDE/i.test(titleText)) {
    errors.push(`homepage title is not IDE-first enough: ${pathname} -> ${titleText}`);
  }
  if (!/Unity Web Shader IDE/i.test(headingText)) {
    errors.push(`homepage h1 is not IDE-first enough: ${pathname} -> ${headingText}`);
  }
  if (!/URP\/Core/i.test(descriptionText) || !/intellisense/i.test(descriptionText)) {
    errors.push(`homepage description is missing IDE learning keywords: ${pathname} -> ${descriptionText}`);
  }
}

function checkHomeStructuredData(pathname, htmlSource, errors) {
  if (!hasJsonLdType(htmlSource, "WebSite")) {
    errors.push(`missing WebSite structured data: ${pathname}`);
  }
  if (!hasJsonLdType(htmlSource, "WebPage")) {
    errors.push(`missing WebPage structured data on home route: ${pathname}`);
  }
}

function checkDocStructuredData(pathname, htmlSource, errors) {
  if (!hasJsonLdType(htmlSource, "WebPage")) {
    errors.push(`missing WebPage structured data on docs route: ${pathname}`);
  }
  if (!hasJsonLdType(htmlSource, "BreadcrumbList")) {
    errors.push(`missing BreadcrumbList structured data on docs route: ${pathname}`);
  }
}

function collectLegacyRouteMentions() {
  const markdownFiles = publicSurfaceRoots.flatMap((rootDir) =>
    collectFiles(rootDir, (absolutePath) => absolutePath.toLowerCase().endsWith(".md")),
  );
  const candidates = [...publicSurfaceFiles, ...markdownFiles].filter(pathExists);
  const findings = [];

  for (const filePath of candidates) {
    const source = fs.readFileSync(filePath, "utf8");
    const lines = source.split(/\r?\n/);
    for (let index = 0; index < lines.length; index += 1) {
      const line = lines[index];
      if (!LEGACY_ROUTE_PATTERN.test(line)) continue;
      findings.push({
        filePath,
        lineNo: index + 1,
        line: line.trim(),
      });
    }
  }

  return findings;
}

function formatFilePath(filePath) {
  return path.relative(repoRoot, filePath).replace(/\\/g, "/");
}

function withLocalePrefix(routePath, locale) {
  if (locale === "ko") {
    return routePath;
  }
  if (routePath === "/") {
    return `/${locale}/`;
  }
  return `/${locale}${routePath}`;
}

function main() {
  const errors = [];
  const sitemapUrls = collectSitemapUrls();
  if (!pathExists(pagefindRoot)) {
    errors.push("pagefind output is missing. Run `pnpm build` and ensure postbuild indexing succeeds.");
  } else {
    const pagefindEntries = fs.readdirSync(pagefindRoot);
    if (pagefindEntries.length === 0) {
      errors.push("pagefind output directory is empty.");
    }
  }
  const exactSitemapPaths = new Set(
    sitemapUrls.map((sitemapUrl) => normalizeExactRoutePath(new URL(sitemapUrl).pathname)),
  );
  const expectedIdeFileRoutePaths = collectExpectedIdeFileRoutePaths();

  for (const requiredPath of getRequiredSitemapRoutePaths()) {
    const exactRequiredPath = normalizeExactRoutePath(requiredPath);
    if (!exactSitemapPaths.has(exactRequiredPath)) {
      errors.push(`required canonical route missing from sitemap: ${exactRequiredPath}`);
    }
  }

  for (const routePath of expectedIdeFileRoutePaths) {
    const exactPath = normalizeExactRoutePath(routePath);
    if (!exactSitemapPaths.has(exactPath)) {
      errors.push(`shader file route missing from sitemap: ${exactPath}`);
    }
  }

  for (const sitemapUrl of sitemapUrls) {
    const url = new URL(sitemapUrl);
    const policy = getSeoRoutePolicy(url.pathname);
    if (!policy.sitemapEligible) {
      errors.push(`sitemap includes non-eligible route: ${url.pathname} (${policy.reason})`);
      continue;
    }

    const htmlPath = resolveBuiltHtmlPath(url.pathname);
    if (!pathExists(htmlPath)) {
      errors.push(`missing built HTML for sitemap route: ${url.pathname} -> ${formatFilePath(htmlPath)}`);
      continue;
    }

    const htmlSource = fs.readFileSync(htmlPath, "utf8");
    const robots = readRobotsMeta(htmlSource);
    if (!robots) {
      errors.push(`missing robots meta: ${url.pathname}`);
    } else if (/^\s*noindex\b/i.test(robots)) {
      errors.push(`sitemap route renders noindex: ${url.pathname} (${robots})`);
    }

    const canonicalHref = readCanonicalHref(htmlSource);
    if (!canonicalHref) {
      errors.push(`missing canonical href: ${url.pathname}`);
      continue;
    }

    let canonicalUrl;
    try {
      canonicalUrl = new URL(canonicalHref);
    } catch {
      errors.push(`invalid canonical href: ${url.pathname} (${canonicalHref})`);
      continue;
    }

    if (canonicalUrl.origin !== url.origin) {
      errors.push(`canonical origin mismatch: ${url.pathname} -> ${canonicalHref}`);
      continue;
    }

    const canonicalPath = normalizeRoutePath(canonicalUrl.pathname);
    const expectedPath = normalizeRoutePath(url.pathname);
    if (canonicalPath !== expectedPath) {
      errors.push(`canonical path mismatch: ${url.pathname} -> ${canonicalHref}`);
    }

    if (!hasMetaPropertyContent(htmlSource, "og:image:type")) {
      errors.push(`missing og:image:type meta: ${url.pathname}`);
    }
    if (!hasMetaPropertyContent(htmlSource, "og:image:width")) {
      errors.push(`missing og:image:width meta: ${url.pathname}`);
    }
    if (!hasMetaPropertyContent(htmlSource, "og:image:height")) {
      errors.push(`missing og:image:height meta: ${url.pathname}`);
    }
    if (!hasMetaNameContent(htmlSource, "twitter:image:alt")) {
      errors.push(`missing twitter:image:alt meta: ${url.pathname}`);
    }

    if (policy.kind === "ide") {
      checkIdeSeoShell(url.pathname, htmlSource, policy.workbenchPage, errors);
    }

    if (policy.kind === "ide-file") {
      checkIdeFileSeoShell(url.pathname, htmlSource, errors);
    }

    if (policy.kind === "doc") {
      checkDocsLayoutSeoShell(url.pathname, htmlSource, policy.locale, errors);
      if (!hasPagefindBodyMarker(htmlSource)) {
        errors.push(`indexable docs/home route is missing pagefind body marker: ${url.pathname}`);
      }
      if (hasPagefindIgnoreAll(htmlSource)) {
        errors.push(`indexable docs/home route incorrectly opts out of pagefind: ${url.pathname}`);
      }
    }

    if (policy.kind === "home") {
      checkHomeLayoutSeoShell(url.pathname, htmlSource, policy.locale, errors);
      if (!hasPagefindBodyMarker(htmlSource)) {
        errors.push(`indexable docs/home route is missing pagefind body marker: ${url.pathname}`);
      }
      if (hasPagefindIgnoreAll(htmlSource)) {
        errors.push(`indexable docs/home route incorrectly opts out of pagefind: ${url.pathname}`);
      }
    }

    if (policy.kind === "home") {
      checkHomeIdeEmphasis(url.pathname, htmlSource, errors);
      checkHomeSeoCopy(url.pathname, htmlSource, errors);
      checkHomeStructuredData(url.pathname, htmlSource, errors);
    }

    if (policy.kind === "doc") {
      checkDocStructuredData(url.pathname, htmlSource, errors);
    }
  }

  const explicitNoindexPaths = [
    ...SUPPORTED_SEO_LOCALES.filter((locale) => !INDEXABLE_HOME_LOCALES.has(locale)).map((locale) =>
      locale === "ko" ? "/" : `/${locale}/`,
    ),
    ...getDocsRouteEntries().flatMap((entry) =>
      entry.relativePath.startsWith("imported/") &&
      entry.routePath.split("/").filter(Boolean).length <= 3
        ? SUPPORTED_SEO_LOCALES.map((locale) => withLocalePrefix(entry.routePath, locale))
        : [],
    ),
  ];

  for (const locale of SUPPORTED_SEO_LOCALES) {
    for (const routePath of Object.values(IDE_PAGE_ROUTES[locale])) {
      const htmlPath = resolveBuiltHtmlPath(routePath);
      if (!pathExists(htmlPath)) {
        errors.push(`missing built HTML for IDE route: ${normalizeExactRoutePath(routePath)} -> ${formatFilePath(htmlPath)}`);
        continue;
      }
      const htmlSource = fs.readFileSync(htmlPath, "utf8");
      if (!hasPagefindIgnoreAll(htmlSource)) {
        errors.push(`IDE route must opt out of pagefind indexing: ${normalizeExactRoutePath(routePath)}`);
      }
    }
  }

  for (const noindexPath of explicitNoindexPaths) {
    const exactPath = normalizeExactRoutePath(noindexPath);
    if (exactSitemapPaths.has(exactPath)) {
      errors.push(`noindex support route leaked into sitemap: ${exactPath}`);
    }

    const htmlPath = resolveBuiltHtmlPath(noindexPath);
    if (!pathExists(htmlPath)) {
      errors.push(`missing built HTML for noindex route: ${exactPath} -> ${formatFilePath(htmlPath)}`);
      continue;
    }

    const htmlSource = fs.readFileSync(htmlPath, "utf8");
    const robots = readRobotsMeta(htmlSource);
    if (!/^\s*noindex\b/i.test(robots)) {
      errors.push(`support route must render noindex: ${exactPath} (${robots || "missing robots"})`);
    }
    if (!hasPagefindIgnoreAll(htmlSource)) {
      errors.push(`support route must opt out of pagefind indexing: ${exactPath}`);
    }
    if (
      hasJsonLdType(htmlSource, "WebSite") ||
      hasJsonLdType(htmlSource, "WebPage") ||
      hasJsonLdType(htmlSource, "BreadcrumbList")
    ) {
      errors.push(`noindex support route should not emit indexable structured data: ${exactPath}`);
    }
  }

  for (const legacyPath of getRemovedLegacyRoutePaths()) {
    const htmlPath = resolveBuiltHtmlPath(legacyPath);
    if (pathExists(htmlPath)) {
      errors.push(`removed legacy route still built: ${formatFilePath(htmlPath)}`);
    }
  }

  const legacyMentions = collectLegacyRouteMentions();
  for (const finding of legacyMentions) {
    errors.push(
      `legacy route mention remains in public docs: ${formatFilePath(finding.filePath)}:${finding.lineNo} -> ${finding.line}`,
    );
  }

  if (errors.length > 0) {
    console.error("[check-seo-indexability] failed");
    for (const error of errors) {
      console.error(`- ${error}`);
    }
    process.exit(1);
  }

  console.log(`[check-seo-indexability] ok (${sitemapUrls.length} sitemap URLs checked)`);
}

try {
  main();
} catch (error) {
  console.error("[check-seo-indexability] failed");
  console.error(error instanceof Error ? error.message : String(error));
  process.exit(1);
}
