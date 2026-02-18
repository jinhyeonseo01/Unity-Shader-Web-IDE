import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  transformerMetaHighlight,
  transformerMetaWordHighlight,
  transformerNotationWordHighlight,
  transformerRemoveNotationEscape,
} from "@shikijs/transformers";
import markdownItAbbr from "markdown-it-abbr";
import markdownItAttrs from "markdown-it-attrs";
import markdownItDeflist from "markdown-it-deflist";
import markdownItFootnote from "markdown-it-footnote";
import markdownItMark from "markdown-it-mark";
import markdownItMultimdTable from "markdown-it-multimd-table";
import markdownItSub from "markdown-it-sub";
import markdownItSup from "markdown-it-sup";
import markdownItTaskLists from "markdown-it-task-lists";
import { defineConfig } from "vitepress";

type DocEntry = {
  relativePath: string;
  title: string;
  description: string;
};

const siteTitle = "Unity 6 URP 렌더링 & 쉐이더 학습 문서";
const siteDescription =
  "Unity 6와 URP 기반 셰이더 구조를 분석하고, 애니메이션 스타일(Subculture) 렌더링 기법을 체계적으로 정리한 학습 및 코드 레퍼런스 아카이브입니다. HLSL 구현 예제, 라이팅 모델 분석, 셰도우·림라이트·톤 쉐이딩 등 실제 코드 기반 접근을 제공합니다.";
// 배포 시 SITE_URL만 실제 도메인으로 주입하면 sitemap/robots/og:url이 함께 반영됩니다.
const siteUrl = (process.env.SITE_URL || "https://example.com").replace(/\/+$/, "");

const configDir = path.dirname(fileURLToPath(import.meta.url));
const docsRoot = path.resolve(configDir, "..");
const sorter = new Intl.Collator("en", { numeric: true, sensitivity: "base" });

const allDocs = collectDocs(docsRoot).filter((doc) => doc.relativePath !== "index.md");
const importedDocs = allDocs.filter((doc) => doc.relativePath.startsWith("imported/"));
const coreDocs = allDocs.filter(
  (doc) => !doc.relativePath.startsWith("generated/") && !doc.relativePath.startsWith("imported/"),
);
const generatedDocs = allDocs.filter(
  (doc) =>
    doc.relativePath.startsWith("generated/") &&
    !isGeneratedCodeLeafDoc(doc.relativePath),
);

export default defineConfig({
  title: siteTitle,
  description: siteDescription,
  lang: "ko-KR",
  ignoreDeadLinks: true,
  lastUpdated: true,
  cleanUrls: true,
  head: [
    ["meta", { name: "theme-color", content: "#0b1020" }],
    ["meta", { property: "og:type", content: "website" }],
    ["meta", { property: "og:title", content: siteTitle }],
    ["meta", { property: "og:description", content: siteDescription }],
    ["meta", { property: "og:url", content: siteUrl }],
    ["meta", { name: "twitter:card", content: "summary" }],
    ["meta", { name: "twitter:title", content: siteTitle }],
    ["meta", { name: "twitter:description", content: siteDescription }],
    ["link", { rel: "icon", href: "/favicon.svg", type: "image/svg+xml" }],
  ],
  sitemap: {
    hostname: siteUrl,
    transformItems(items) {
      return items.filter((item) => {
        try {
          const rawUrl = item.url || "";
          const pathname = rawUrl.startsWith("http") ? new URL(rawUrl).pathname : rawUrl;
          if (isGeneratedCodeLeafRoute(pathname)) {
            return false;
          }

          const serialized = JSON.stringify(item);
          if (serialized.includes("/generated/") && serialized.includes("/code/")) {
            return false;
          }

          return true;
        }
        catch {
          return true;
        }
      });
    },
  },
  buildEnd(siteConfig) {
    const sitemapPath = path.join(siteConfig.outDir, "sitemap.xml");
    if (fs.existsSync(sitemapPath)) {
      const xml = fs.readFileSync(sitemapPath, "utf8");
      const openTagMatch = xml.match(/^<\?xml[^>]*\?><urlset[^>]*>/);
      if (openTagMatch) {
        const openTag = openTagMatch[0];
        const keptEntries = Array.from(xml.matchAll(/<url><loc>([^<]+)<\/loc><\/url>/g))
          .filter((match) => !shouldDropSitemapLoc(match[1]))
          .map((match) => match[0])
          .join("");
        fs.writeFileSync(sitemapPath, `${openTag}${keptEntries}</urlset>`, "utf8");
      }
    }

    const robotsPath = path.join(siteConfig.outDir, "robots.txt");
    const robots = ["User-agent: *", "Allow: /", "", `Sitemap: ${siteUrl}/sitemap.xml`, ""].join(
      "\n",
    );
    fs.writeFileSync(robotsPath, robots, "utf8");
  },
  markdown: {
    lineNumbers: true,
    codeTransformers: [
      transformerMetaHighlight(),
      transformerMetaWordHighlight(),
      transformerNotationWordHighlight({ matchAlgorithm: "v3" }),
      transformerRemoveNotationEscape(),
    ],
    config(md) {
      md.set({
        linkify: true,
      });

      md.use(markdownItMultimdTable, {
        multiline: true,
        rowspan: true,
        headerless: true,
        multibody: true,
      });
      md.use(markdownItAttrs);
      md.use(markdownItFootnote);
      md.use(markdownItDeflist);
      md.use(markdownItAbbr);
      md.use(markdownItMark);
      md.use(markdownItSub);
      md.use(markdownItSup);
      md.use(markdownItTaskLists, {
        enabled: true,
        label: true,
        labelAfter: true,
      });

      md.core.ruler.push("normalize-book-prefixed-links", (state) => {
        for (const token of state.tokens) {
          rewriteTokenLink(token);
          if (Array.isArray(token.children)) {
            for (const childToken of token.children) {
              rewriteTokenLink(childToken);
            }
          }
        }
      });
    },
  },
  themeConfig: {
    search: {
      provider: "local",
    },
    outline: [2, 3],
    nav: [
      { text: "Quick Start", link: "/00-getting-started" },
      { text: "Roadmap", link: "/00-roadmap" },
      { text: "Generated", link: "/generated/README" },
    ],
    sidebar: [
      {
        text: "Main Chapters",
        items: coreDocs.map((doc) => ({
          text: doc.title,
          link: toRoutePath(doc.relativePath),
        })),
      },
      {
        text: "Imported",
        items: importedDocs.map((doc) => ({
          text: doc.title,
          link: toRoutePath(doc.relativePath),
        })),
      },
      {
        text: "Generated",
        items: generatedDocs.map((doc) => ({
          text: doc.title,
          link: toRoutePath(doc.relativePath),
        })),
      },
    ],
  },
});

function collectDocs(currentDir: string, relativeDir = ""): DocEntry[] {
  const docs: DocEntry[] = [];
  const entries = fs.readdirSync(currentDir, { withFileTypes: true });

  entries.sort((a, b) => sortByName(a.name, b.name));

  for (const entry of entries) {
    if (entry.name === ".vitepress") {
      continue;
    }

    const absolutePath = path.join(currentDir, entry.name);
    const relativePath = relativeDir
      ? path.posix.join(relativeDir, entry.name)
      : entry.name;

    if (entry.isDirectory()) {
      docs.push(...collectDocs(absolutePath, relativePath));
      continue;
    }

    if (!entry.isFile() || !entry.name.toLowerCase().endsWith(".md")) {
      continue;
    }

    docs.push(readDocEntry(absolutePath, relativePath));
  }

  return docs;
}

function readDocEntry(filePath: string, relativePath: string): DocEntry {
  const raw = fs.readFileSync(filePath, "utf8");
  const normalized = raw.replace(/\r\n/g, "\n");
  const frontmatterMatch = normalized.match(/^---\n([\s\S]*?)\n---\n?/);
  const frontmatterBody = frontmatterMatch?.[1] ?? "";
  const body = frontmatterMatch ? normalized.slice(frontmatterMatch[0].length) : normalized;

  const frontmatterTitle = readFrontmatterValue(frontmatterBody, "title");
  const frontmatterDescription = readFrontmatterValue(frontmatterBody, "description");
  const headingTitle = readHeadingTitle(body);
  const fallbackTitle = path.basename(relativePath, ".md");

  return {
    relativePath: relativePath.replace(/\\/g, "/"),
    title: frontmatterTitle || headingTitle || fallbackTitle,
    description: frontmatterDescription || "",
  };
}

function readFrontmatterValue(frontmatterBody: string, key: string): string {
  const regex = new RegExp(`^${escapeRegex(key)}\\s*:\\s*(.+)$`, "m");
  const match = frontmatterBody.match(regex);
  if (!match) {
    return "";
  }
  return stripQuotes(match[1].trim());
}

function readHeadingTitle(markdownBody: string): string {
  const match = markdownBody.match(/^#\s+(.+)$/m);
  return match ? match[1].trim() : "";
}

function toRoutePath(relativePath: string): string {
  const normalized = relativePath.replace(/\\/g, "/").replace(/\.md$/i, "");
  if (normalized.toLowerCase() === "index") {
    return "/";
  }
  if (normalized.toLowerCase().endsWith("/index")) {
    return `/${normalized.slice(0, -"/index".length)}/`;
  }
  return `/${normalized}`;
}

function isGeneratedCodeLeafDoc(relativePath: string): boolean {
  const normalized = relativePath.replace(/\\/g, "/");
  return (
    normalized.startsWith("generated/") &&
    normalized.includes("/code/") &&
    !normalized.endsWith("/code/index.md")
  );
}

function isGeneratedCodeLeafRoute(routePath: string): boolean {
  const normalizedPath = routePath.startsWith("/") ? routePath : `/${routePath}`;
  const normalized = normalizedPath.replace(/\/+$/, "");
  return (
    normalized.startsWith("/generated/") &&
    normalized.includes("/code/") &&
    !normalized.endsWith("/code")
  );
}

function shouldDropSitemapLoc(loc: string): boolean {
  try {
    const pathname = loc.startsWith("http") ? new URL(loc).pathname : loc;
    return isGeneratedCodeLeafRoute(pathname);
  }
  catch {
    return false;
  }
}

function rewriteTokenLink(token: {
  type: string;
  attrGet: (name: string) => string | null;
  attrSet: (name: string, value: string) => void;
}): void {
  if (token.type !== "link_open") {
    return;
  }

  const href = token.attrGet("href");
  if (!href) {
    return;
  }

  const rewritten = normalizeBookPrefixedHref(href);
  if (rewritten !== href) {
    token.attrSet("href", rewritten);
  }
}

function normalizeBookPrefixedHref(href: string): string {
  if (href.startsWith("/book/")) {
    return `/${href.slice("/book/".length)}`;
  }
  if (href.startsWith("book/")) {
    return `/${href.slice("book/".length)}`;
  }
  return href;
}

function stripQuotes(value: string): string {
  if (value.length < 2) {
    return value;
  }
  if (
    (value.startsWith('"') && value.endsWith('"')) ||
    (value.startsWith("'") && value.endsWith("'"))
  ) {
    return value.slice(1, -1);
  }
  return value;
}

function escapeRegex(value: string): string {
  return value.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

function sortByName(a: string, b: string): number {
  return sorter.compare(a, b);
}
