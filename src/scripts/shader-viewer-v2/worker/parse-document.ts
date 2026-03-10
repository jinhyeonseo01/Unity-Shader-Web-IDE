import type { DocumentIndex } from "./types";
import { parseShaderLabScopeRouter } from "./shaderlab-router";
import { parseHlslWithAstAdapter } from "./ast/hlsl-ast-adapter";
import { preprocessHlslSource } from "./preprocess/hlsl-preprocessor";
import { buildSemanticIr } from "./semantic-ir/builder";
import type { ViewerV2Reference, ViewerV2Symbol } from "../types";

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
  preprocess?: DocumentIndex["preprocess"] | null;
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
    const preprocessor = /^\s*#/.test(line);
    const directive = /^\s*#\s*([A-Za-z_][A-Za-z0-9_]*)/.exec(line);
    const directiveName = String(directive?.[1] || "").toLowerCase();
    const regex = /\b[A-Za-z_][A-Za-z0-9_]*\b/g;
    let match: RegExpExecArray | null = null;
    while ((match = regex.exec(line)) !== null) {
      const name = match[0];
      const lowered = name.toLowerCase();
      const tail = line.slice(match.index + name.length);
      const hint = preprocessor
        ? ((lowered === directiveName || lowered === "defined") ? "pragma" : "macro")
        : (/^\s*\(/.test(tail) ? "function" : (/[A-Z]/.test(name[0]) ? "type" : "value"));
      tokens.push({
        name,
        line: lineNo,
        startCol: match.index + 1,
        endCol: match.index + name.length + 1,
        hint,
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
      externalDefines: new Set<string>(),
      defines: new Set<string>(),
      activeDefineTable: new Map(),
      includeDirectives: [],
      hasUnbalancedConditionals: false,
      branchFrames: [],
      lineStates: new Map(),
      ...params.preprocess,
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

function branchStateAtLine(
  preprocess: DocumentIndex["preprocess"],
  lineNo: number,
): { branchState: "active" | "inactive" | "unknown"; guardExpr: string | null } {
  const lineState = preprocess.lineStates.get(lineNo);
  if (lineState) {
    return {
      branchState: lineState.branchState,
      guardExpr: lineState.guardExpr || null,
    };
  }
  if (preprocess.activeLines.has(lineNo)) return { branchState: "active", guardExpr: null };
  if (preprocess.inactiveLines.has(lineNo)) return { branchState: "inactive", guardExpr: null };
  return { branchState: "unknown", guardExpr: null };
}

function buildSymbolKey(symbol: ViewerV2Symbol): string {
  const signature = String(symbol.signature || "").trim();
  const container = String(symbol.containerSymbolId || "");
  const scope = String(symbol.scopeId || "");
  return `${symbol.kind}:${symbol.fileId}:${symbol.name}:${signature}:${container}:${scope}`;
}

function annotateSymbols(
  symbols: ViewerV2Symbol[],
  preprocess: DocumentIndex["preprocess"],
): ViewerV2Symbol[] {
  return symbols.map((symbol) => {
    const lineState = branchStateAtLine(preprocess, symbol.range.start.line);
    const phase = symbol.kind === "function" || symbol.kind === "struct" || symbol.kind === "cbuffer"
      ? "definition"
      : "declaration";
    return {
      ...symbol,
      symbolKey: symbol.symbolKey || buildSymbolKey(symbol),
      branchState: symbol.branchState || lineState.branchState,
      guardExpr: symbol.guardExpr ?? lineState.guardExpr,
      declContext: symbol.declContext || {
        phase,
        scopePath: symbol.scopeId ? [symbol.scopeId] : undefined,
      },
    };
  });
}

function annotateReferences(
  references: ViewerV2Reference[],
  preprocess: DocumentIndex["preprocess"],
  symbolsById: Map<string, ViewerV2Symbol>,
): ViewerV2Reference[] {
  return references.map((reference) => {
    const lineState = branchStateAtLine(preprocess, reference.range.start.line);
    const target = symbolsById.get(reference.symbolId);
    return {
      ...reference,
      resolvedSymbolId: reference.resolvedSymbolId || target?.symbolId || null,
      resolvedOverloadKey: reference.resolvedOverloadKey || target?.signatureHash || null,
      branchState: reference.branchState || lineState.branchState,
      callsiteId: reference.callsiteId || (reference.refKind === "call"
        ? `callsite:${reference.fileId}:${reference.range.start.line}:${reference.range.start.col}:${reference.name}`
        : null),
    };
  });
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
  externalDefines?: Iterable<string>;
  preprocessOverride?: DocumentIndex["preprocess"] | null;
}): DocumentIndex {
  let normalizedSource = params.source;
  let preprocess: DocumentIndex["preprocess"] | null = null;
  try {
    normalizedSource = params.source.replace(/\r\n/g, "\n");
    const lines = normalizedSource.split("\n");
    // Keep preprocessor state for diagnostics/routing, but retain full symbols/tokens
    // so completion/highlighting stays stable even when build-time defines are unknown.
    preprocess = params.preprocessOverride || preprocessHlslSource({
      fileId: params.fileId,
      source: normalizedSource,
      includeGraph: params.includeGraph || [],
      externalDefines: params.externalDefines,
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
      const symbols = annotateSymbols(hlsl.symbols, preprocess);
      const symbolById = new Map(symbols.map((item) => [item.symbolId, item]));
      const references = annotateReferences(hlsl.references, preprocess, symbolById);
      const semanticIr = buildSemanticIr({
        fileId: params.fileId,
        symbols,
        references,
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
        symbols,
        references,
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

    const symbols = annotateSymbols(allSymbols, preprocess);
    const symbolById = new Map(symbols.map((item) => [item.symbolId, item]));
    const references = annotateReferences(allReferences, preprocess, symbolById);
    const semanticIr = buildSemanticIr({
      fileId: params.fileId,
      symbols,
      references,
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
      symbols,
      references,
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
      source: normalizedSource,
      version: params.version,
      preprocess,
    });
  }
}
