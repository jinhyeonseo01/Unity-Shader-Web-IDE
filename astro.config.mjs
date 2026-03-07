import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

const siteUrl = (process.env.SITE_URL || "https://uslearn.clerindev.com").replace(/\/+$/, "");
const viteCacheDir = process.env.VITE_CACHE_DIR || ".cache/vite-site-seo";

function includeInSitemap(page) {
  const pathname = new URL(page).pathname;
  // Skip legacy meta-refresh redirect placeholders so the IDE routes stay canonical.
  if (
    pathname === "/viewer" ||
    pathname === "/viewer/" ||
    pathname === "/viewer-v2" ||
    pathname === "/viewer-v2/" ||
    pathname === "/en/viewer" ||
    pathname === "/en/viewer/" ||
    pathname === "/en/viewer-v2" ||
    pathname === "/en/viewer-v2/"
  ) {
    return false;
  }

  if (!pathname.startsWith("/en")) return true;

  if (pathname === "/en" || pathname === "/en/") return true;
  if (pathname === "/en/ide" || pathname === "/en/ide/") return true;
  if (pathname.startsWith("/en/generated/")) return true;

  const match = pathname.match(/^\/en\/(\d{2})-/);
  if (match) {
    const chapter = Number(match[1]);
    if (!Number.isNaN(chapter) && chapter >= 0 && chapter <= 22) {
      return true;
    }
  }

  return false;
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
