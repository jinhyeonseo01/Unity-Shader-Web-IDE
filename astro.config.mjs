import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";
import { isSitemapEligiblePath } from "./tools/_lib/seo-route-policy.mjs";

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
  vite: {
    plugins: [tailwindcss()],
    cacheDir: viteCacheDir,
    optimizeDeps: {
      // Windows 환경에서 optimizeDeps prebundle 단계가 종종 EPERM(rename)로 실패해서
      // 정적 문서 사이트 빌드 안정성을 위해 비활성화합니다.
      disabled: true,
    },
  },
});
