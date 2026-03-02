import type { DocumentIndex } from "./types";
import { parseShaderLabScopeRouter } from "./shaderlab-router";
import { parseHlslWithAstAdapter } from "./ast/hlsl-ast-adapter";
import { preprocessHlslSource } from "./preprocess/hlsl-preprocessor";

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
  previousAst?: { parser: "fallback-regex" | "external-grammar"; sourceHash: string; lineCount: number; version: number } | null;
}): DocumentIndex {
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
  };
}
