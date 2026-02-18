import { useRoute, withBase } from "vitepress";
import DefaultTheme from "vitepress/theme";
import { defineComponent, h, nextTick, onMounted, watch } from "vue";
import "./custom.css";

const CONTROL_KEYWORDS = new Set([
  "if",
  "for",
  "while",
  "switch",
  "case",
  "return",
  "catch",
  "foreach",
  "do",
  "else",
  "break",
  "continue",
  "discard",
]);

type ParsedGeneratedCodePath = {
  versionDir: string;
  root: "URP" | "CORE";
  relativeFile: string;
  alias: string;
};

function parseGeneratedCodePath(routePath: string): ParsedGeneratedCodePath | null {
  const normalized = routePath.split("#")[0].split("?")[0].replace(/\/+$/, "");
  const match = normalized.match(/^\/generated\/(urp-[^/]+)\/code\/(URP|CORE)\/(.+)$/);
  if (!match) {
    return null;
  }

  const versionDir = match[1];
  const root = match[2] as "URP" | "CORE";
  const relativeFile = decodeURIComponent(match[3]);
  const alias = `<${root}>/${relativeFile}`;

  return {
    versionDir,
    root,
    relativeFile,
    alias,
  };
}

function sanitizeSymbolName(name: string): string {
  const lowered = name.toLowerCase();
  const replaced = lowered.replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "");
  return replaced || "sym";
}

function normalizeAliasPath(aliasPath: string): string | null {
  const match = aliasPath.match(/^<(URP|CORE)>\/(.+)$/);
  if (!match) {
    return null;
  }

  const prefix = match[1];
  const rawBody = match[2];
  const outSegments: string[] = [];

  for (const segment of rawBody.split("/")) {
    if (!segment || segment === ".") {
      continue;
    }
    if (segment === "..") {
      if (outSegments.length > 0) {
        outSegments.pop();
      }
      continue;
    }
    outSegments.push(segment);
  }

  return `<${prefix}>/${outSegments.join("/")}`;
}

function resolveIncludeAlias(includePath: string, currentAlias: string): string | null {
  const trimmed = includePath.trim();
  if (!trimmed) {
    return null;
  }

  const urpPkgPrefix = "Packages/com.unity.render-pipelines.universal/";
  if (trimmed.startsWith(urpPkgPrefix)) {
    return normalizeAliasPath(`<URP>/${trimmed.slice(urpPkgPrefix.length)}`);
  }

  const corePkgPrefix = "Packages/com.unity.render-pipelines.core/";
  if (trimmed.startsWith(corePkgPrefix)) {
    return normalizeAliasPath(`<CORE>/${trimmed.slice(corePkgPrefix.length)}`);
  }

  if (trimmed.startsWith("<URP>/") || trimmed.startsWith("<CORE>/")) {
    return normalizeAliasPath(trimmed);
  }

  if (/^[A-Za-z]+:/.test(trimmed) || trimmed.startsWith("/")) {
    return null;
  }

  const lastSlash = currentAlias.lastIndexOf("/");
  if (lastSlash < 0) {
    return null;
  }
  const baseDir = currentAlias.slice(0, lastSlash + 1);
  return normalizeAliasPath(`${baseDir}${trimmed}`);
}

function aliasToDocPath(aliasPath: string, versionDir: string): string | null {
  const urpPrefix = "<URP>/";
  if (aliasPath.startsWith(urpPrefix)) {
    const rel = aliasPath.slice(urpPrefix.length);
    const encoded = rel.split("/").map((segment) => encodeURIComponent(segment)).join("/");
    return `/generated/${versionDir}/code/URP/${encoded}`;
  }

  const corePrefix = "<CORE>/";
  if (aliasPath.startsWith(corePrefix)) {
    const rel = aliasPath.slice(corePrefix.length);
    const encoded = rel.split("/").map((segment) => encodeURIComponent(segment)).join("/");
    return `/generated/${versionDir}/code/CORE/${encoded}`;
  }

  return null;
}

type FunctionSymbolTarget = {
  alias: string;
  line: number;
  anchor: string;
};

type HlslSymbolIndex = {
  kind?: string;
  versionDir?: string;
  generatedAt?: string | null;
  functions?: Record<string, FunctionSymbolTarget[]>;
};

function getSymbolIndexCache(): Record<string, Promise<HlslSymbolIndex | null>> {
  const key = "__unityShaderStudySymbolIndexCache";
  const globalAny = globalThis as unknown as Record<string, unknown>;
  const existing = globalAny[key] as Record<string, Promise<HlslSymbolIndex | null>> | undefined;
  if (existing) {
    return existing;
  }
  const created: Record<string, Promise<HlslSymbolIndex | null>> = {};
  globalAny[key] = created;
  return created;
}

function getSymbolIndex(versionDir: string): Promise<HlslSymbolIndex | null> {
  const cache = getSymbolIndexCache();
  if (!cache[versionDir]) {
    const href = withBase(`/generated/${versionDir}/symbols/symbols.index.json`);
    cache[versionDir] = fetch(href)
      .then(async (res) => {
        if (!res.ok) {
          return null;
        }
        const json = (await res.json()) as HlslSymbolIndex;
        return json;
      })
      .catch(() => null);
  }
  return cache[versionDir];
}

function parseFunctionDefinitionName(lineText: string): string | null {
  const line = lineText.trim();
  if (!line || line.startsWith("#") || line.startsWith("//")) {
    return null;
  }

  const parenPos = line.indexOf("(");
  if (parenPos < 0) {
    return null;
  }

  const left = line.slice(0, parenPos).trim();
  if (!left || /[=.]/.test(left)) {
    return null;
  }

  const leftParts = left.split(/\s+/).filter(Boolean);
  if (leftParts.length < 2) {
    return null;
  }

  const first = leftParts[0].toLowerCase();
  if (CONTROL_KEYWORDS.has(first)) {
    return null;
  }

  const name = leftParts[leftParts.length - 1];
  if (!/^[A-Za-z_]\w*$/.test(name)) {
    return null;
  }

  if (/;\s*$/.test(line) && !line.includes("{")) {
    return null;
  }

  return name;
}

function stripLineComment(lineText: string): string {
  const idx = lineText.indexOf("//");
  if (idx >= 0) {
    return lineText.slice(0, idx);
  }
  return lineText;
}

function findFunctionCallCandidates(lineText: string): Array<{ name: string; startOffset: number }> {
  const trimmed = lineText.trim();
  if (!trimmed || trimmed.startsWith("#")) {
    return [];
  }

  const scanText = stripLineComment(lineText);
  const out: Array<{ name: string; startOffset: number }> = [];
  const re = /\b([A-Za-z_]\w*)\s*\(/g;

  let match: RegExpExecArray | null;
  while ((match = re.exec(scanText))) {
    const name = match[1];
    const lower = name.toLowerCase();
    if (CONTROL_KEYWORDS.has(lower)) {
      continue;
    }

    const startOffset = match.index;
    const prevChar = startOffset > 0 ? scanText[startOffset - 1] : "";
    // Skip method calls: foo.Bar( ) / ptr->Bar( )
    if (prevChar === "." || prevChar === ">") {
      continue;
    }

    out.push({ name, startOffset });
    // Safety cap: keep DOM work bounded for pathological lines.
    if (out.length >= 48) {
      break;
    }
  }

  return out;
}

function parseAliasRoot(aliasPath: string): "URP" | "CORE" | null {
  if (aliasPath.startsWith("<URP>/")) {
    return "URP";
  }
  if (aliasPath.startsWith("<CORE>/")) {
    return "CORE";
  }
  return null;
}

function commonPrefixScore(a: string, b: string): number {
  const stripRoot = (s: string) => s.replace(/^<(?:URP|CORE)>\/?/, "");
  const aSeg = stripRoot(a).split("/");
  const bSeg = stripRoot(b).split("/");
  const len = Math.min(aSeg.length, bSeg.length);
  let score = 0;
  for (let i = 0; i < len; i += 1) {
    if (aSeg[i] !== bSeg[i]) {
      break;
    }
    score += 1;
  }
  return score;
}

function pickBestTarget(
  targets: FunctionSymbolTarget[],
  currentAlias: string,
): FunctionSymbolTarget | null {
  if (targets.length === 0) {
    return null;
  }
  if (targets.length === 1) {
    return targets[0];
  }

  const exact = targets.find((t) => t.alias === currentAlias);
  if (exact) {
    return exact;
  }

  const currentRoot = parseAliasRoot(currentAlias);
  if (currentRoot) {
    const prefix = `<${currentRoot}>/`;
    const sameRoot = targets.filter((t) => t.alias.startsWith(prefix));
    if (sameRoot.length === 1) {
      return sameRoot[0];
    }
    if (sameRoot.length > 1) {
      targets = sameRoot;
    }
  }

  let best = targets[0];
  let bestScore = commonPrefixScore(currentAlias, best.alias);
  for (const candidate of targets.slice(1)) {
    const score = commonPrefixScore(currentAlias, candidate.alias);
    if (score > bestScore) {
      best = candidate;
      bestScore = score;
    }
  }

  return best;
}

function wrapFirstTextOccurrenceWithLink(
  lineEl: HTMLElement,
  target: string,
  href: string,
  className: string,
): boolean {
  if (!target) {
    return false;
  }

  const walker = document.createTreeWalker(
    lineEl,
    NodeFilter.SHOW_TEXT,
    {
      acceptNode(node) {
        const textValue = node.nodeValue ?? "";
        if (!textValue.includes(target)) {
          return NodeFilter.FILTER_SKIP;
        }

        const parent = node.parentElement;
        if (!parent || parent.closest("a")) {
          return NodeFilter.FILTER_SKIP;
        }

        return NodeFilter.FILTER_ACCEPT;
      },
    },
  );

  let currentNode = walker.nextNode();
  while (currentNode) {
    const textNode = currentNode as Text;
    const textValue = textNode.nodeValue ?? "";
    const index = textValue.indexOf(target);

    if (index >= 0) {
      const before = textValue.slice(0, index);
      const after = textValue.slice(index + target.length);

      const fragment = document.createDocumentFragment();
      if (before) {
        fragment.appendChild(document.createTextNode(before));
      }

      const anchor = document.createElement("a");
      anchor.className = className;
      anchor.href = href.startsWith("/") ? withBase(href) : href;
      anchor.textContent = target;
      fragment.appendChild(anchor);

      if (after) {
        fragment.appendChild(document.createTextNode(after));
      }

      textNode.parentNode?.replaceChild(fragment, textNode);
      return true;
    }

    currentNode = walker.nextNode();
  }

  return false;
}

function wrapTextRangeWithLinkByOffset(
  lineEl: HTMLElement,
  startOffset: number,
  length: number,
  href: string,
  className: string,
): boolean {
  if (length <= 0) {
    return false;
  }

  const walker = document.createTreeWalker(lineEl, NodeFilter.SHOW_TEXT);
  let offset = 0;

  let currentNode = walker.nextNode();
  while (currentNode) {
    const textNode = currentNode as Text;
    const textValue = textNode.nodeValue ?? "";
    const nextOffset = offset + textValue.length;

    if (startOffset >= offset && startOffset + length <= nextOffset) {
      const parent = textNode.parentElement;
      if (parent?.closest("a")) {
        return false;
      }

      const localStart = startOffset - offset;
      const before = textValue.slice(0, localStart);
      const middle = textValue.slice(localStart, localStart + length);
      const after = textValue.slice(localStart + length);

      if (middle.length !== length) {
        return false;
      }

      const fragment = document.createDocumentFragment();
      if (before) {
        fragment.appendChild(document.createTextNode(before));
      }

      const anchor = document.createElement("a");
      anchor.className = className;
      anchor.href = href.startsWith("/") ? withBase(href) : href;
      anchor.textContent = middle;
      fragment.appendChild(anchor);

      if (after) {
        fragment.appendChild(document.createTextNode(after));
      }

      textNode.parentNode?.replaceChild(fragment, textNode);
      return true;
    }

    offset = nextOffset;
    currentNode = walker.nextNode();
  }

  return false;
}

async function decorateGeneratedCodeBlocks(routePath: string): Promise<void> {
  const parsedPath = parseGeneratedCodePath(routePath);
  if (!parsedPath) {
    return;
  }

  const lineElements = document.querySelectorAll<HTMLElement>(".vp-doc .vp-code code .line");
  if (lineElements.length === 0) {
    return;
  }

  const symbolIndex = await getSymbolIndex(parsedPath.versionDir);
  const functionsMap = symbolIndex?.functions ?? null;

  lineElements.forEach((lineEl, zeroBasedIndex) => {
    const lineNumber = zeroBasedIndex + 1;
    const lineText = lineEl.textContent ?? "";

    const includeMatch = lineText.match(/^\s*#\s*(?:include|include_with_pragmas)\s*[<"]([^">]+)[">]/);
    if (includeMatch && !lineEl.dataset.includeLinked) {
      const includePath = includeMatch[1].trim();
      const includeAlias = resolveIncludeAlias(includePath, parsedPath.alias);
      if (includeAlias) {
        const includeHref = aliasToDocPath(includeAlias, parsedPath.versionDir);
        if (includeHref) {
          if (
            wrapFirstTextOccurrenceWithLink(
              lineEl,
              includePath,
              includeHref,
              "code-inline-link code-include-link",
            )
          ) {
            lineEl.dataset.includeLinked = "1";
          }
        }
      }
    }

    if (!lineEl.dataset.functionLinked) {
      const functionName = parseFunctionDefinitionName(lineText);
      if (functionName) {
        const anchor = `#fn-${sanitizeSymbolName(functionName)}-l${lineNumber}`;
        if (
          wrapFirstTextOccurrenceWithLink(
            lineEl,
            functionName,
            anchor,
            "code-inline-link code-function-link",
          )
        ) {
          lineEl.dataset.functionLinked = "1";
        }

        // Don't try to cross-link calls on a definition line.
        return;
      }
    }

    if (lineEl.dataset.callLinked || !functionsMap) {
      return;
    }

    const candidates = findFunctionCallCandidates(lineText);
    if (candidates.length === 0) {
      lineEl.dataset.callLinked = "1";
      return;
    }

    for (const candidate of candidates) {
      const targets = functionsMap[candidate.name];
      if (!targets || targets.length === 0) {
        continue;
      }

      const best = pickBestTarget(targets, parsedPath.alias);
      if (!best) {
        continue;
      }

      const docPath = aliasToDocPath(best.alias, parsedPath.versionDir);
      if (!docPath) {
        continue;
      }

      const href = `${docPath}#${best.anchor}`;
      wrapTextRangeWithLinkByOffset(
        lineEl,
        candidate.startOffset,
        candidate.name.length,
        href,
        "code-inline-link code-call-link",
      );
    }

    lineEl.dataset.callLinked = "1";
  });
}

function scheduleCodeDecoration(routePath: string): void {
  if (typeof window === "undefined") {
    return;
  }

  window.requestAnimationFrame(() => {
    void decorateGeneratedCodeBlocks(routePath);
  });
}

const Layout = defineComponent({
  name: "GeneratedCodeLinkLayout",
  setup() {
    const route = useRoute();

    const runDecoration = () => {
      void nextTick(() => {
        scheduleCodeDecoration(route.path);
      });
    };

    onMounted(() => {
      runDecoration();
    });

    watch(
      () => route.path,
      () => {
        runDecoration();
      },
    );

    return () => h(DefaultTheme.Layout);
  },
});

export default {
  extends: DefaultTheme,
  Layout,
};
