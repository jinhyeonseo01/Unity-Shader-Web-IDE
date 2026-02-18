import { defineConfig } from "astro/config";
import tailwindcss from "@tailwindcss/vite";
import sitemap from "@astrojs/sitemap";

const siteUrl = (process.env.SITE_URL || "https://example.com").replace(/\/+$/, "");

export default defineConfig({
  site: siteUrl,
  output: "static",
  integrations: [sitemap()],
  vite: {
    plugins: [tailwindcss()],
    cacheDir: ".cache/vite-site-seo",
    optimizeDeps: {
      noDiscovery: true,
      include: [],
    },
  },
});
