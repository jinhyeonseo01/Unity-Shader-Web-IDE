import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

const siteUrl = (process.env.SITE_URL || "https://example.com").replace(/\/+$/, "");
const viteCacheDir = process.env.VITE_CACHE_DIR || ".cache/vite-site-seo";

export default defineConfig({
  site: siteUrl,
  output: "static",
  publicDir: "book/public",
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
    cacheDir: viteCacheDir,
    optimizeDeps: {
      noDiscovery: true,
      include: [],
    },
  },
});
