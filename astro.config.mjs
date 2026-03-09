import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import { isSitemapEligiblePath } from "./tools/_lib/seo-route-policy.mjs";
import remarkDocsContent from "./src/plugins/remark-docs-content.mjs";
import rehypeMarkdownPresentation from "./src/plugins/rehype-markdown-presentation.mjs";

const siteUrl = (process.env.SITE_URL || "https://uslearn.clerindev.com").replace(/\/+$/, "");
const viteCacheDir = process.env.VITE_CACHE_DIR || ".cache/vite-site-seo";

function includeInSitemap(page) {
  return isSitemapEligiblePath(new URL(page).pathname);
}

export default defineConfig({
  site: siteUrl,
  output: "static",
  publicDir: "book/public",
  integrations: [sitemap({ filter: includeInSitemap })],
  markdown: {
    remarkPlugins: [remarkDocsContent],
    rehypePlugins: [rehypeMarkdownPresentation],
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
