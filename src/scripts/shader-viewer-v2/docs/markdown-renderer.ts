import MarkdownIt from "markdown-it";

type LinkToken = {
  attrGet: (name: string) => string | null;
  attrSet: (name: string, value: string) => void;
};

const markdown = new MarkdownIt({
  html: false,
  // Keep CommonMark/GFM-like paragraph behavior (single newline does not become <br>).
  breaks: false,
  linkify: true,
  typographer: true,
});

const defaultLinkOpenRenderer = markdown.renderer.rules.link_open?.bind(markdown.renderer.rules);
markdown.renderer.rules.link_open = (
  tokens: any[],
  index: number,
  options: any,
  env: any,
  self: any,
) => {
  const token = tokens[index] as LinkToken;
  const href = String(token.attrGet("href") || "");

  if (isExternalHref(href)) {
    token.attrSet("target", "_blank");
    token.attrSet("rel", mergeRelTokens(token.attrGet("rel"), ["noopener", "noreferrer"]));
  }

  if (defaultLinkOpenRenderer) {
    return defaultLinkOpenRenderer(tokens, index, options, env, self);
  }
  return self.renderToken(tokens, index, options);
};

const defaultTableOpenRenderer = markdown.renderer.rules.table_open?.bind(markdown.renderer.rules);
markdown.renderer.rules.table_open = (
  tokens: any[],
  index: number,
  options: any,
  env: any,
  self: any,
) => {
  const tableOpen = defaultTableOpenRenderer
    ? defaultTableOpenRenderer(tokens, index, options, env, self)
    : self.renderToken(tokens, index, options);
  return `<div class="shader-viewer-v2-docs-table-wrap">${tableOpen}`;
};

const defaultTableCloseRenderer = markdown.renderer.rules.table_close?.bind(markdown.renderer.rules);
markdown.renderer.rules.table_close = (
  tokens: any[],
  index: number,
  options: any,
  env: any,
  self: any,
) => {
  const tableClose = defaultTableCloseRenderer
    ? defaultTableCloseRenderer(tokens, index, options, env, self)
    : self.renderToken(tokens, index, options);
  return `${tableClose}</div>`;
};

export function renderHelpMarkdown(markdownText: string): string {
  return markdown.render(String(markdownText || ""));
}

function isExternalHref(rawHref: string): boolean {
  const href = String(rawHref || "").trim().toLowerCase();
  if (!href) return false;
  return href.startsWith("http://") || href.startsWith("https://") || href.startsWith("//");
}

function mergeRelTokens(currentRel: string | null, required: string[]): string {
  const tokens = new Set(
    String(currentRel || "")
      .split(/\s+/u)
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean),
  );

  for (const token of required) {
    tokens.add(token);
  }

  return Array.from(tokens).join(" ");
}

