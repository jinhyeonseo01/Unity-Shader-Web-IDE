import MarkdownIt from "markdown-it";
import hljs from "highlight.js";
import markdownItAnchor from "markdown-it-anchor";
import markdownItAbbr from "markdown-it-abbr";
import markdownItAttrs from "markdown-it-attrs";
import markdownItDeflist from "markdown-it-deflist";
import markdownItFootnote from "markdown-it-footnote";
import markdownItMark from "markdown-it-mark";
import markdownItMermaid from "markdown-it-mermaid";
import markdownItMultimdTable from "markdown-it-multimd-table";
import markdownItSub from "markdown-it-sub";
import markdownItSup from "markdown-it-sup";
import markdownItTaskLists from "markdown-it-task-lists";
import markdownItTocDoneRight from "markdown-it-toc-done-right";
import { rewriteMarkdownHref } from "./doc-routes";
import type { Locale } from "./i18n";
import { normalizeLocale } from "./i18n";

type MarkdownPlugin = (...args: unknown[]) => unknown;

type LinkToken = {
  type: string;
  tag?: string;
  attrs?: Array<[string, string]>;
  content?: string;
  attrGet: (name: string) => string | null;
  attrSet: (name: string, value: string) => void;
  children?: LinkToken[];
};

export type TocItem = {
  id: string;
  level: number;
  text: string;
};

type RenderMarkdownOptions = {
  stripLeadingH1?: boolean;
};

const markdown = new MarkdownIt({
  html: true,
  linkify: true,
  breaks: true,
  highlight: (code: string, languageHint: string) => highlightFenceCode(code, languageHint),
});

markdown.use(markdownItMultimdTable, {
  multiline: true,
  rowspan: true,
  headerless: true,
  multibody: true,
});
markdown.use(markdownItAttrs);
markdown.use(markdownItFootnote);
markdown.use(markdownItDeflist);
markdown.use(markdownItAbbr);
markdown.use(markdownItMark);
markdown.use(markdownItSub);
markdown.use(markdownItSup);
markdown.use(markdownItTaskLists, {
  enabled: true,
  label: true,
  labelAfter: true,
});
markdown.use(markdownItAnchor, {
  level: [2, 3, 4, 5, 6],
  tabIndex: false,
});
markdown.use(markdownItTocDoneRight, {
  level: [2, 3, 4],
  listType: "ul",
  containerClass: "markdown-toc",
});
markdown.use(resolveMarkdownPlugin(markdownItMermaid, "markdown-it-mermaid"));

const defaultFenceRenderer = markdown.renderer.rules.fence?.bind(markdown.renderer.rules);
markdown.renderer.rules.fence = (
  tokens: any[],
  index: number,
  options: any,
  env: any,
  self: any,
) => {
  const token = tokens[index];
  const info = (token.info || "").trim();
  const rawLanguage = info ? info.split(/\s+/u)[0].toLowerCase() : "";
  const normalizedLanguage = normalizeFenceLanguage(rawLanguage);

  const renderedFence = defaultFenceRenderer
    ? defaultFenceRenderer(tokens, index, options, env, self)
    : self.renderToken(tokens, index, options);

  if (!normalizedLanguage || normalizedLanguage === "mermaid") {
    return renderedFence;
  }

  const fenceWithHighlightClass = ensureHljsClassOnFenceHtml(renderedFence);
  const label = escapeHtml(formatFenceLanguageLabel(normalizedLanguage));
  const languageClass = escapeHtml(normalizedLanguage);
  return (
    `<div class="md-code-block md-code-block--${languageClass}" data-code-lang="${languageClass}">` +
    `<div class="md-code-block__lang">${label}</div>` +
    fenceWithHighlightClass +
    "</div>"
  );
};

markdown.core.ruler.push("normalize-internal-doc-links", (state: {
  env?: { currentDocRelativePath?: string; locale?: Locale };
  tokens: LinkToken[];
}) => {
  const currentDocRelativePath =
    typeof state.env?.currentDocRelativePath === "string"
      ? state.env.currentDocRelativePath
      : "";
  const locale = normalizeLocale(state.env?.locale);

  for (const token of state.tokens) {
    rewriteTokenLink(token, currentDocRelativePath, locale);
    if (Array.isArray(token.children)) {
      for (const childToken of token.children) {
        rewriteTokenLink(childToken, currentDocRelativePath, locale);
      }
    }
  }
});

export function renderMarkdown(
  markdownText: string,
  currentDocRelativePath: string,
  locale: Locale = "ko",
  options?: RenderMarkdownOptions,
): {
  html: string;
  toc: TocItem[];
} {
  const env = { currentDocRelativePath, locale };
  const parsedTokens = markdown.parse(markdownText, env) as LinkToken[];
  const tokens = options?.stripLeadingH1 ? stripLeadingPrimaryHeading(parsedTokens) : parsedTokens;
  const toc = extractToc(tokens);
  const html = markdown.renderer.render(tokens, markdown.options, env);
  return { html, toc };
}

function stripLeadingPrimaryHeading(tokens: LinkToken[]): LinkToken[] {
  const headingStartIndex = tokens.findIndex(
    (token) => token.type === "heading_open" && token.tag === "h1",
  );
  let normalizedTokens = tokens;

  if (headingStartIndex >= 0) {
    const headingEndIndex = tokens.findIndex(
      (token, index) => index > headingStartIndex && token.type === "heading_close" && token.tag === "h1",
    );
    if (headingEndIndex >= 0) {
      normalizedTokens = tokens.filter((_, index) => index < headingStartIndex || index > headingEndIndex);
    }
  }

  for (const token of normalizedTokens) {
    if ((token.type === "heading_open" || token.type === "heading_close") && token.tag === "h1") {
      token.tag = "h2";
    }
  }

  return normalizedTokens;
}

function rewriteTokenLink(token: LinkToken, currentDocRelativePath: string, locale: Locale): void {
  if (token.type !== "link_open") {
    return;
  }

  const href = token.attrGet("href");
  if (!href) {
    return;
  }

  const rewritten = rewriteMarkdownHref(href, currentDocRelativePath, locale);
  if (rewritten !== href) {
    token.attrSet("href", rewritten);
  }
}

function extractToc(tokens: LinkToken[]): TocItem[] {
  const toc: TocItem[] = [];

  for (let i = 0; i < tokens.length; i += 1) {
    const token = tokens[i];
    if (token.type !== "heading_open") {
      continue;
    }

    const tag = token.tag || "";
    if (!/^h[1-6]$/.test(tag)) {
      continue;
    }

    const level = Number(tag.slice(1));
    if (level < 2 || level > 4) {
      continue;
    }

    const id = token.attrGet?.("id") || getTokenAttr(token, "id");
    const inlineToken = tokens[i + 1];
    const text = (inlineToken?.content || "").trim();
    if (!id || !text) {
      continue;
    }

    toc.push({ id, level, text });
  }

  return toc;
}

function getTokenAttr(token: LinkToken, attrName: string): string {
  if (!Array.isArray(token.attrs)) {
    return "";
  }
  const match = token.attrs.find(([key]) => key === attrName);
  return match ? match[1] : "";
}

function resolveMarkdownPlugin(moduleLike: unknown, moduleName: string): MarkdownPlugin {
  if (typeof moduleLike === "function") {
    return moduleLike as MarkdownPlugin;
  }

  const maybeDefault = (moduleLike as { default?: unknown })?.default;
  if (typeof maybeDefault === "function") {
    return maybeDefault as MarkdownPlugin;
  }

  throw new Error(`${moduleName} 플러그인을 함수로 로드하지 못했습니다.`);
}

function highlightFenceCode(code: string, languageHint: string): string {
  const language = resolveHighlightLanguage(languageHint);
  if (!language) {
    return escapeHtml(code);
  }

  try {
    return hljs.highlight(code, { language, ignoreIllegals: true }).value;
  } catch {
    return escapeHtml(code);
  }
}

function resolveHighlightLanguage(languageHint: string): string {
  const rawLanguage = (languageHint || "").trim().split(/\s+/u)[0].toLowerCase();
  const normalized = normalizeFenceLanguage(rawLanguage);
  const candidates: string[] = [];

  const pushCandidate = (value: string): void => {
    if (!value || candidates.includes(value)) {
      return;
    }
    candidates.push(value);
  };

  if (normalized) {
    pushCandidate(normalized);
  }
  if (rawLanguage) {
    pushCandidate(rawLanguage);
  }
  if (normalized === "shaderlab") {
    pushCandidate("hlsl");
    pushCandidate("cpp");
    pushCandidate("glsl");
  }
  if (normalized === "hlsl") {
    pushCandidate("hlsl");
    pushCandidate("cpp");
    pushCandidate("glsl");
  }
  if (normalized === "csharp") {
    pushCandidate("csharp");
    pushCandidate("cs");
  }

  return candidates.find((candidate) => !!hljs.getLanguage(candidate)) || "";
}

function ensureHljsClassOnFenceHtml(html: string): string {
  if (!html.includes("<code")) {
    return html;
  }

  if (/<code[^>]*class="/u.test(html)) {
    return html.replace(/<code([^>]*?)class="([^"]*)"/u, (_match, before: string, classNames: string) => {
      const tokens = classNames.split(/\s+/u).filter(Boolean);
      if (!tokens.includes("hljs")) {
        tokens.unshift("hljs");
      }
      return `<code${before}class="${tokens.join(" ")}"`;
    });
  }

  return html.replace(/<code/u, '<code class="hljs"');
}

function normalizeFenceLanguage(language: string): string {
  const normalized = (language || "").trim().toLowerCase();
  if (!normalized) {
    return "";
  }

  if (normalized === "c#" || normalized === "cs" || normalized === "csharp") {
    return "csharp";
  }
  if (normalized === "shader" || normalized === "shaderlab") {
    return "shaderlab";
  }
  return normalized;
}

function formatFenceLanguageLabel(language: string): string {
  if (language === "csharp") {
    return "C#";
  }
  if (language === "shaderlab") {
    return "ShaderLab";
  }
  return language.toUpperCase();
}

function escapeHtml(value: string): string {
  return value
    .replace(/&/g, "&amp;")
    .replace(/</g, "&lt;")
    .replace(/>/g, "&gt;")
    .replace(/"/g, "&quot;")
    .replace(/'/g, "&#39;");
}
