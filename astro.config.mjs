import fs from "node:fs";
import { defineConfig } from "astro/config";
import mdx from "@astrojs/mdx";
import { unified } from "@astrojs/markdown-remark";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import astroExpressiveCode from "astro-expressive-code";
import rehypeExternalLinks from "rehype-external-links";
import rehypeKatex from "rehype-katex";
import remarkDirective from "remark-directive";
import remarkDirectiveRehype from "remark-directive-rehype";
import remarkGithubAdmonitionsToDirectives from "remark-github-admonitions-to-directives";
import remarkMath from "remark-math";
import {
  DEFAULT_SEO_LOCALE,
  SUPPORTED_SEO_LOCALES,
  getSeoRoutePolicy,
  isSitemapEligiblePath,
} from "./src/lib/seo-route-policy.mjs";
import remarkDocsContent from "./src/plugins/remark-docs-content.mjs";
import rehypeMarkdownPresentation from "./src/plugins/rehype-markdown-presentation.mjs";

const siteUrl = (process.env.SITE_URL || "https://uslearn.clerindev.com").replace(/\/+$/, "");
const viteCacheDir = process.env.VITE_CACHE_DIR || ".cache/vite-site-seo";

function includeInSitemap(page) {
  return isSitemapEligiblePath(new URL(page).pathname);
}

function withSitemapLocalePrefix(routePath, locale) {
  if (locale === DEFAULT_SEO_LOCALE) {
    return routePath;
  }
  if (routePath === "/") {
    return `/${locale}/`;
  }
  return `/${locale}${routePath}`;
}

function resolveSitemapAlternateLinks(pageUrl) {
  const url = new URL(pageUrl);
  const policy = getSeoRoutePolicy(url.pathname);
  if (!policy.baseRoutePath || policy.singleLocale) {
    return [];
  }

  const links = SUPPORTED_SEO_LOCALES
    .map((locale) => {
      const routePath = withSitemapLocalePrefix(policy.baseRoutePath, locale);
      const alternatePolicy = getSeoRoutePolicy(routePath);
      if (!alternatePolicy.indexable || !alternatePolicy.sitemapEligible) {
        return null;
      }
      return {
        lang: locale,
        url: new URL(routePath, siteUrl).toString(),
      };
    })
    .filter(Boolean);

  if (links.length <= 1) {
    return [];
  }

  links.push({
    hreflang: "x-default",
    url: new URL(withSitemapLocalePrefix(policy.baseRoutePath, DEFAULT_SEO_LOCALE), siteUrl).toString(),
  });
  return links;
}

// Shader source pages change only when the Unity packages are synced, so their
// lastmod is the sync date (plan §3.10 5, docs/guides/UNITY_PACKAGE_UPDATE.md).
const PACKAGE_SYNCED_AT = (() => {
  try {
    const source = JSON.parse(fs.readFileSync(new URL("./Packages/UNITY_PACKAGE_SOURCE.json", import.meta.url), "utf8"));
    return typeof source.syncedAt === "string" ? source.syncedAt : undefined;
  } catch {
    return undefined;
  }
})();
// Route kinds with their own sitemap file (sitemap-<name>-0.xml); the rest
// stays in sitemap-0.xml.
const SITEMAP_CHUNK_KINDS = { symbols: "ide-symbol", sources: "ide-file", folders: "ide-folder" };
const PACKAGE_SOURCE_KINDS = new Set(Object.values(SITEMAP_CHUNK_KINDS));
const sitemapRouteKind = (url) => getSeoRoutePolicy(new URL(url).pathname).kind;

function serializeSitemapItem(item) {
  const links = resolveSitemapAlternateLinks(item.url);
  if (links.length > 0) {
    item.links = links;
  }
  if (PACKAGE_SYNCED_AT && PACKAGE_SOURCE_KINDS.has(sitemapRouteKind(item.url))) {
    item.lastmod = PACKAGE_SYNCED_AT;
  }
  return item;
}

const sitemapChunks = Object.fromEntries(Object.entries(SITEMAP_CHUNK_KINDS)
  .map(([name, kind]) => [name, (item) => (sitemapRouteKind(item.url) === kind ? item : undefined)]));

export default defineConfig({
  site: siteUrl,
  output: "static",
  publicDir: "book/public",
  integrations: [astroExpressiveCode(), mdx(), sitemap({
    filter: includeInSitemap,
    serialize: serializeSitemapItem,
    chunks: sitemapChunks,
  })],
  markdown: {
    // Astro 7's default Markdown processor (Sätteri) does not run remark/rehype
    // plugins; the unified processor does.
    processor: unified({
      remarkPlugins: [
        remarkDirective,
        remarkGithubAdmonitionsToDirectives,
        remarkMath,
        remarkDocsContent,
        remarkDirectiveRehype,
      ],
      rehypePlugins: [
        [rehypeExternalLinks, { target: "_blank", rel: ["noopener", "noreferrer"] }],
        rehypeKatex,
        rehypeMarkdownPresentation,
      ],
    }),
  },
  vite: {
    plugins: [tailwindcss()],
    cacheDir: viteCacheDir,
    optimizeDeps: {
      // Windows 환경에서 optimizeDeps prebundle discovery 단계가 종종
      // EPERM(rename)로 실패해서, Vite 5.1 지원 설정으로 discovery를 막습니다.
      noDiscovery: true,
    },
  },
});
