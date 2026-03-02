import type { DocumentIndex } from "./types";
import { parseShaderLabScopeRouter } from "./shaderlab-router";
import { parseHlslWithFallback } from "./hlsl-parser";

export function parseDocument(params: {
  fileId: string;
  language: "hlsl" | "shaderlab";
  source: string;
  version: number;
}): DocumentIndex {
  const normalizedSource = params.source.replace(/\r\n/g, "\n");
  const lines = normalizedSource.split("\n");

  if (params.language === "hlsl") {
    const hlsl = parseHlslWithFallback({
      fileId: params.fileId,
      source: normalizedSource,
      lineOffset: 0,
      lineLimit: null,
    });
    return {
      fileId: params.fileId,
      language: params.language,
      version: params.version,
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

  for (const block of router.blockMap) {
    if (block.contentStartLine > block.contentEndLine) continue;
    const hlsl = parseHlslWithFallback({
      fileId: params.fileId,
      source: normalizedSource,
      lineOffset: 0,
      lineLimit: {
        start: block.contentStartLine,
        end: block.contentEndLine,
      },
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

