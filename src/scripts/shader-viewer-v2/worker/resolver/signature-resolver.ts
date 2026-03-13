import type { ViewerV2AnalysisContextOverlay, ViewerV2SignatureHelp, ViewerV2Symbol } from "../../types";
import { IndexStore } from "../index-store";
import { splitTopLevelCommaSegments } from "../semantic/signature-utils";
import type { RequestControl } from "../request-control";
import { createQueryEngine } from "../semantic/query-engine";

function toSignature(symbol: ViewerV2Symbol) {
  const label = symbol.signature || `${symbol.name}(...)`;
  const open = label.indexOf("(");
  const close = label.lastIndexOf(")");
  const paramsRaw = open >= 0 && close > open ? label.slice(open + 1, close) : "";
  const parameters = splitTopLevelCommaSegments(paramsRaw)
    .map((part) => part.text.trim())
    .filter(Boolean)
    .map((part) => ({ label: part }));
  return {
    label,
    documentation: symbol.detail || "",
    parameters,
  };
}

export async function resolveSignatureHelp(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
  control?: RequestControl,
  options?: {
    analysisOverlay?: ViewerV2AnalysisContextOverlay | null;
    bridgeSafetyMode?: "safe-under-bridge-ambiguity" | null;
  },
): Promise<ViewerV2SignatureHelp | null> {
  control?.throwIfCanceled("signature:start");
  const engine = await createQueryEngine(store, fileId, {
    control,
    analysisOverlay: options?.analysisOverlay || null,
  });
  if (!engine) return null;
  await control?.yieldCheckpoint("signature:engine-ready");
  const context = engine.getContext(position);
  if (context.kind === "Comment") return null;

  await control?.yieldCheckpoint("signature:context-ready");
  const call = engine.resolveCall(position);
  if (!call || call.ranked.length === 0) return null;
  await control?.yieldCheckpoint("signature:call-ready");

  return {
    signatures: call.ranked.slice(0, 12).map(toSignature),
    activeSignature: 0,
    activeParameter: call.call.argIndex,
  };
}
