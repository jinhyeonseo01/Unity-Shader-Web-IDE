import type { DocumentIndex } from "./types";
import { parseShaderLabScopeRouter } from "./shaderlab-router";
import { parseHlslWithAstAdapter } from "./ast/hlsl-ast-adapter";
import { preprocessHlslSource } from "./preprocess/hlsl-preprocessor";
import { buildSemanticIr } from "./semantic-ir/builder";

function hashString(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return `h${(hash >>> 0).toString(16)}`;
}

function parseTokenOnlyDocument(params: {
  fileId: string;
  language: "hlsl" | "shaderlab";
  source: string;
  version: number;
}): DocumentIndex {
  const source = params.source.replace(/\r\n/g, "\n");
  const lines = source.split("\n");
  const tokens: Array<{
    name: string;
    line: number;
    startCol: number;
    endCol: number;
    hint: "value" | "type" | "function" | "macro" | "semantic" | "pragma" | "include" | "attribute";
  }> = [];
  for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
    const line = lines[lineNo - 1] || "";
    const regex = /\b[A-Za-z_][A-Za-z0-9_]*\b/g;
    let match: RegExpExecArray | null = null;
    while ((match = regex.exec(line)) !== null) {
      const name = match[0];
      tokens.push({
        name,
        line: lineNo,
        startCol: match.index + 1,
        endCol: match.index + name.length + 1,
        hint: /[A-Z]/.test(name[0]) ? "type" : "value",
      });
    }
  }

  const localScopes = [
    {
      scopeId: `scope:file:${params.fileId}`,
      fileId: params.fileId,
      parentScopeId: null,
      startLine: 1,
      endLine: Math.max(1, lines.length),
      kind: "file" as const,
    },
  ];

  const semanticIr = buildSemanticIr({
    fileId: params.fileId,
    symbols: [],
    references: [],
    localScopes,
  });

  return {
    fileId: params.fileId,
    language: params.language,
    version: params.version,
    ast: {
      parser: "token-only",
      sourceHash: hashString(source),
      lineCount: lines.length,
      version: params.version,
    },
    preprocess: {
      activeLines: new Set<number>(),
      inactiveLines: new Set<number>(),
      defines: new Set<string>(),
      includeDirectives: [],
      hasUnbalancedConditionals: false,
    },
    source,
    lines,
    symbols: [],
    references: [],
    diagnostics: [],
    outline: [],
    tokens,
    blockMap: [],
    sourceMap: [],
    localScopes,
    semanticIr,
    degradedMode: true,
    degradedReason: "parse-failed",
  };
}

export function parseDocument(params: {
  fileId: string;
  language: "hlsl" | "shaderlab";
  source: string;
  version: number;
  includeGraph?: Array<{
    sourceFileId?: string;
    fileId?: string;
    literal?: string;
    target: string;
    kind: "include" | "include_with_pragmas";
    range: { start: { line: number; col: number }; end: { line: number; col: number } };
  }>;
  previousAst?: { parser: "fallback-regex" | "external-grammar" | "token-only"; sourceHash: string; lineCount: number; version: number } | null;
}): DocumentIndex {
  try {
    const normalizedSource = params.source.replace(/\r\n/g, "\n");
    const lines = normalizedSource.split("\n");
    // Keep preprocessor state for diagnostics/routing, but retain full symbols/tokens
    // so completion/highlighting stays stable even when build-time defines are unknown.
    const preprocess = preprocessHlslSource({
      fileId: params.fileId,
      source: normalizedSource,
      includeGraph: params.includeGraph || [],
    });

    if (params.language === "hlsl") {
      const hlsl = parseHlslWithAstAdapter({
        fileId: params.fileId,
        source: normalizedSource,
        version: params.version,
        lineOffset: 0,
        lineLimit: null,
        previousAst: params.previousAst || null,
      });
      const semanticIr = buildSemanticIr({
        fileId: params.fileId,
        symbols: hlsl.symbols,
        references: hlsl.references,
        localScopes: hlsl.localScopes,
      });
      return {
        fileId: params.fileId,
        language: params.language,
        version: params.version,
        ast: hlsl.ast,
        preprocess,
        source: normalizedSource,
        lines,
        symbols: hlsl.symbols,
        references: hlsl.references,
        diagnostics: hlsl.diagnostics,
        outline: hlsl.outline,
        tokens: hlsl.tokens,
        blockMap: [],
        sourceMap: [],
        localScopes: hlsl.localScopes,
        semanticIr,
        degradedMode: false,
        degradedReason: null,
      };
    }

    const router = parseShaderLabScopeRouter(params.fileId, normalizedSource);
    const allSymbols = [...router.shaderlabSymbols];
    const allOutline = [...router.shaderlabOutline];
    const allReferences = [];
    const allDiagnostics = [];
    const allTokens = [];
    const allScopes = [...router.localScopes];
    const shaderlabAst = {
      parser: "fallback-regex" as const,
      sourceHash: `router:${params.version}:${params.fileId}`,
      lineCount: lines.length,
      version: params.version,
    };

    for (const block of router.blockMap) {
      if (block.contentStartLine > block.contentEndLine) continue;
      const hlsl = parseHlslWithAstAdapter({
        fileId: params.fileId,
        source: normalizedSource,
        version: params.version,
        lineOffset: 0,
        lineLimit: {
          start: block.contentStartLine,
          end: block.contentEndLine,
        },
        previousAst: params.previousAst || null,
      });
      allSymbols.push(...hlsl.symbols);
      allOutline.push(...hlsl.outline);
      allReferences.push(...hlsl.references);
      allDiagnostics.push(...hlsl.diagnostics);
      allTokens.push(...hlsl.tokens);
      allScopes.push(...hlsl.localScopes);
    }

    const semanticIr = buildSemanticIr({
      fileId: params.fileId,
      symbols: allSymbols,
      references: allReferences,
      localScopes: allScopes,
    });

    return {
      fileId: params.fileId,
      language: params.language,
      version: params.version,
      ast: shaderlabAst,
      preprocess,
      source: normalizedSource,
      lines,
      symbols: allSymbols,
      references: allReferences,
      diagnostics: allDiagnostics,
      outline: allOutline,
      tokens: allTokens,
      blockMap: router.blockMap,
      sourceMap: router.sourceMap,
      localScopes: allScopes,
      semanticIr,
      degradedMode: false,
      degradedReason: null,
    };
  } catch {
    return parseTokenOnlyDocument({
      fileId: params.fileId,
      language: params.language,
      source: params.source,
      version: params.version,
    });
  }
}
