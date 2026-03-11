import type { ViewerV2AnalysisContextOverlay, ViewerV2Hover, ViewerV2Symbol } from "../../types";
import { traceRuntime } from "../../runtime-trace";
import { makeRange } from "../providers/shared";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import { createQueryEngine } from "../semantic/query-engine";
import type { QueryContextKind } from "../router/context-router";
import { isBuiltinSymbol } from "../semantic/symbol-visibility";

function isCallableSymbol(symbol: ViewerV2Symbol): boolean {
  return symbol.kind === "function" || symbol.kind === "intrinsic";
}

function isTypeLikeSymbol(symbol: ViewerV2Symbol): boolean {
  return symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer";
}

function isBuiltinIntrinsicSymbol(symbol: ViewerV2Symbol): boolean {
  return symbol.kind === "intrinsic" && isBuiltinSymbol(symbol);
}

function resolveSymbolFileLanguage(store: IndexStore, symbol: ViewerV2Symbol): string {
  if (symbol.fileId === "__builtin__") return "builtin";
  const file = store.getConfig().files.find((entry) => entry.fileId === symbol.fileId);
  if (file?.language) return file.language;
  if (/\.shader$/i.test(symbol.fileId)) return "shaderlab";
  if (/\.(hlsl|hlsli|cg|cginc|compute)$/i.test(symbol.fileId)) return "hlsl";
  return "unknown";
}

function filterHoverCandidates(
  symbols: ViewerV2Symbol[],
  contextKind: QueryContextKind,
): ViewerV2Symbol[] {
  if (symbols.length === 0) return symbols;
  if (contextKind === "TypePos") {
    const typeSymbols = symbols.filter(isTypeLikeSymbol);
    return typeSymbols.length > 0 ? typeSymbols : symbols;
  }
  if (contextKind === "MemberAccess") {
    const fieldSymbols = symbols.filter((symbol) => symbol.kind === "field");
    return fieldSymbols.length > 0 ? fieldSymbols : symbols;
  }
  if (contextKind === "Directive") {
    const directiveSymbols = symbols.filter(
      (symbol) => symbol.kind === "macro" || symbol.kind === "pragma" || symbol.kind === "include",
    );
    return directiveSymbols.length > 0 ? directiveSymbols : symbols;
  }
  if (contextKind === "ValuePos") {
    const valueFirst = symbols.filter((symbol) => !isTypeLikeSymbol(symbol));
    return valueFirst.length > 0 ? valueFirst : symbols;
  }
  return symbols;
}

function sortHoverFallbackCandidates(
  symbols: ViewerV2Symbol[],
  currentFileId: string,
  includeTargets: ReadonlySet<string>,
  currentLine: number,
): ViewerV2Symbol[] {
  const rank = (symbol: ViewerV2Symbol): [number, number, number, number, number, string] => {
    const callablePenalty = isCallableSymbol(symbol) ? 0 : 1;
    const intrinsicPenalty = isBuiltinIntrinsicSymbol(symbol) ? 2 : (symbol.kind === "intrinsic" ? 1 : 0);
    const signaturePenalty = /\.\.\./.test(String(symbol.signature || "")) ? 1 : 0;
    const localityPenalty = symbol.fileId === "__builtin__"
      ? 3
      : symbol.fileId === currentFileId
        ? 0
        : includeTargets.has(symbol.fileId)
          ? 1
          : 2;
    const lineDistance = Math.abs((symbol.range?.start?.line || 1) - currentLine);
    return [
      callablePenalty,
      intrinsicPenalty,
      signaturePenalty,
      localityPenalty,
      lineDistance,
      symbol.symbolId,
    ];
  };
  return [...symbols].sort((a, b) => {
    const ar = rank(a);
    const br = rank(b);
    if (ar[0] !== br[0]) return ar[0] - br[0];
    if (ar[1] !== br[1]) return ar[1] - br[1];
    if (ar[2] !== br[2]) return ar[2] - br[2];
    if (ar[3] !== br[3]) return ar[3] - br[3];
    if (ar[4] !== br[4]) return ar[4] - br[4];
    return ar[5].localeCompare(br[5]);
  });
}

function symbolMarkdown(store: IndexStore, symbol: ViewerV2Symbol): string[] {
  const lines: string[] = [];
  if (isCallableSymbol(symbol)) {
    lines.push(`\`\`\`hlsl\n${symbol.signature || `${symbol.detail || "void"} ${symbol.name}()`}\n\`\`\``);
  } else if (symbol.kind === "macro") {
    lines.push(`\`\`\`hlsl\n#define ${symbol.name}\n\`\`\``);
  } else if (symbol.kind === "include") {
    lines.push(`\`#include "${symbol.name}"\``);
  } else {
    const detail = symbol.detail ? `${symbol.detail} ` : "";
    lines.push(`\`\`\`hlsl\n${detail}${symbol.name}\n\`\`\``);
  }
  if (symbol.hover) {
    lines.push(symbol.hover);
  } else {
    const fileLanguage = resolveSymbolFileLanguage(store, symbol);
    lines.push(`kind: \`${symbol.kind}\` · file: \`${symbol.fileId}\` · language: \`${fileLanguage}\``);
  }
  if (symbol.branchState && symbol.branchState !== "active") {
    lines.push(`branch: \`${symbol.branchState}\``);
  }
  return lines;
}

export async function resolveHover(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
  control?: RequestControl,
  options?: { analysisOverlay?: ViewerV2AnalysisContextOverlay | null },
): Promise<ViewerV2Hover | null> {
  const startTime = performance.now();
  control?.throwIfCanceled("hover:start");
  const engineStart = performance.now();
  const engine = await createQueryEngine(store, fileId, {
    control,
    analysisOverlay: options?.analysisOverlay || null,
  });
  const engineElapsedMs = Math.round((performance.now() - engineStart) * 100) / 100;
  if (!engine) {
    traceRuntime("ls-worker", "hover-resolver", {
      fileId,
      position,
      engineElapsedMs,
      totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
      result: "missing-engine",
    });
    return null;
  }
  await control?.yieldCheckpoint("hover:engine-ready");
  const context = engine.getContext(position);
  if (context.kind === "Comment") {
    traceRuntime("ls-worker", "hover-resolver", {
      fileId,
      position,
      engineElapsedMs,
      contextKind: context.kind,
      totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
      result: "comment-context",
    });
    return null;
  }

  const wordInfo = engine.getWord(position);
  if (!wordInfo) {
    traceRuntime("ls-worker", "hover-resolver", {
      fileId,
      position,
      engineElapsedMs,
      contextKind: context.kind,
      totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
      result: "no-word",
    });
    return null;
  }
  await control?.yieldCheckpoint("hover:context-ready");
  const callResolveStart = performance.now();
  const call = engine.resolveCallAtIdentifier(position, wordInfo.word);
  const callResolveElapsedMs = Math.round((performance.now() - callResolveStart) * 100) / 100;
  const callCandidates = call && call.call.name === wordInfo.word
    ? call.ranked.filter(isCallableSymbol)
    : [];
  await control?.yieldCheckpoint("hover:candidates-ready");
  let identifierResolveElapsedMs: number | null = null;
  const resolvedCandidates = callCandidates.length > 0
    ? callCandidates
    : (() => {
      const identifierResolveStart = performance.now();
      const candidates = sortHoverFallbackCandidates(
        filterHoverCandidates(engine.resolveIdentifierCandidates(position, wordInfo.word), context.kind),
        fileId,
        engine.includeTargets,
        position.line,
      );
      identifierResolveElapsedMs = Math.round((performance.now() - identifierResolveStart) * 100) / 100;
      return candidates;
    })();
  control?.throwIfCanceled("hover:finalize");
  const symbol = resolvedCandidates[0];
  traceRuntime("ls-worker", "hover-resolver", {
    fileId,
    position,
    word: wordInfo.word,
    contextKind: context.kind,
    engineElapsedMs,
    callResolveElapsedMs,
    identifierResolveElapsedMs,
    usedCallResolution: callCandidates.length > 0,
    callCandidateCount: callCandidates.length,
    resolvedCandidateCount: resolvedCandidates.length,
    selectedSymbolId: symbol?.symbolId ?? null,
    selectedKind: symbol?.kind ?? null,
    totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
    result: symbol ? "ok" : "no-symbol",
  });
  if (!symbol) return null;
  return {
    range: makeRange(position.line, wordInfo.startCol, position.line, wordInfo.endCol),
    markdown: symbolMarkdown(store, symbol),
  };
}
