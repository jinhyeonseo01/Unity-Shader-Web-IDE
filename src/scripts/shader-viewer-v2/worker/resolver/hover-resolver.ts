import type { ViewerV2AnalysisContextOverlay, ViewerV2Hover, ViewerV2Symbol } from "../../types";
import { traceRuntime } from "../../runtime-trace";
import { makeRange } from "../providers/shared";
import { IndexStore } from "../index-store";
import type { RequestControl } from "../request-control";
import { createQueryEngine } from "../semantic/query-engine";

function isCallableSymbol(symbol: ViewerV2Symbol): boolean {
  return symbol.kind === "function" || symbol.kind === "intrinsic";
}

function resolveSymbolFileLanguage(store: IndexStore, symbol: ViewerV2Symbol): string {
  if (symbol.fileId === "__builtin__") return "builtin";
  const file = store.getConfig().files.find((entry) => entry.fileId === symbol.fileId);
  if (file?.language) return file.language;
  if (/\.shader$/i.test(symbol.fileId)) return "shaderlab";
  if (/\.(hlsl|hlsli|cg|cginc|compute)$/i.test(symbol.fileId)) return "hlsl";
  return "unknown";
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

function includeTargetMarkdown(targetFileId: string): string[] {
  return [
    `\`#include "${targetFileId}"\``,
    `kind: \`include\` · file: \`${targetFileId}\` · language: \`hlsl\``,
  ];
}

export async function resolveHover(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
  control?: RequestControl,
  options?: {
    analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
    bridgeSafetyMode?: "safe-under-bridge-ambiguity" | null;
  },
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
  const primaryResolveStart = performance.now();
  const primary = engine.resolvePrimaryTargetAtPosition(position, wordInfo?.word);
  const primaryResolveElapsedMs = Math.round((performance.now() - primaryResolveStart) * 100) / 100;
  if (primary.kind === "none") {
    traceRuntime("ls-worker", "hover-resolver", {
      fileId,
      position,
      engineElapsedMs,
      contextKind: context.kind,
      primaryResolveElapsedMs,
      totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
      result: wordInfo ? "no-symbol" : "no-word",
    });
    return null;
  }
  await control?.yieldCheckpoint("hover:context-ready");
  await control?.yieldCheckpoint("hover:candidates-ready");
  control?.throwIfCanceled("hover:finalize");
  const symbol = primary.kind === "symbol" ? primary.symbol : null;
  const markdown = primary.kind === "include-target"
    ? includeTargetMarkdown(primary.includeTargetFileId)
    : (symbol ? symbolMarkdown(store, symbol) : null);
  const range = wordInfo
    ? makeRange(position.line, wordInfo.startCol, position.line, wordInfo.endCol)
    : makeRange(position.line, position.col, position.line, position.col + 1);
  traceRuntime("ls-worker", "hover-resolver", {
    fileId,
    position,
    word: wordInfo?.word || null,
    contextKind: context.kind,
    engineElapsedMs,
    primaryResolveElapsedMs,
    usedCallResolution: primary.usedCallResolution,
    resolvedCandidateCount: primary.candidates.length,
    selectedSymbolId: symbol?.symbolId ?? null,
    selectedKind: primary.kind === "include-target" ? "include-target" : (symbol?.kind ?? null),
    totalElapsedMs: Math.round((performance.now() - startTime) * 100) / 100,
    result: markdown ? "ok" : "no-symbol",
  });
  if (!markdown) return null;
  return {
    range,
    markdown,
  };
}
