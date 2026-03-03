import type { ViewerV2SignatureHelp, ViewerV2Symbol } from "../../types";
import { IndexStore } from "../index-store";
import { splitTopLevelCommaSegments } from "../semantic/signature-utils";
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

export function resolveSignatureHelp(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): ViewerV2SignatureHelp | null {
  const engine = createQueryEngine(store, fileId);
  if (!engine) return null;
  const context = engine.getContext(position);
  if (context.kind === "Comment") return null;

  const call = engine.resolveCall(position);
  if (!call || call.ranked.length === 0) return null;

  return {
    signatures: call.ranked.slice(0, 12).map(toSignature),
    activeSignature: 0,
    activeParameter: call.call.argIndex,
  };
}
