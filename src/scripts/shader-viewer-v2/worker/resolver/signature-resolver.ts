import type { ViewerV2SignatureHelp, ViewerV2Symbol } from "../../types";
import { IndexStore } from "../index-store";
import { collectScopeChain, findInnermostScope } from "../semantic/scope-graph";
import { inferCallArgTypes, sortOverloads } from "../semantic/overload-resolver";
import { routeQueryContext } from "../router/context-router";

function findCallContext(line: string, col: number): { name: string; argIndex: number } | null {
  const left = line.slice(0, Math.max(0, col - 1));
  const open = left.lastIndexOf("(");
  if (open < 0) return null;
  const before = left.slice(0, open).trimEnd();
  const nameMatch = /([A-Za-z_][A-Za-z0-9_]*)$/.exec(before);
  if (!nameMatch) return null;
  const args = left.slice(open + 1).trim();
  const argIndex = args ? args.split(",").length - 1 : 0;
  return { name: nameMatch[1], argIndex: Math.max(0, argIndex) };
}

function toSignature(symbol: ViewerV2Symbol) {
  const label = symbol.signature || `${symbol.name}(...)`;
  const open = label.indexOf("(");
  const close = label.lastIndexOf(")");
  const paramsRaw = open >= 0 && close > open ? label.slice(open + 1, close) : "";
  const parameters = paramsRaw
    .split(",")
    .map((part) => part.trim())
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
  const doc = store.getDocument(fileId);
  if (!doc) return null;
  const context = routeQueryContext(doc, position);
  if (context.kind === "Comment") return null;
  const call = findCallContext(context.lineText, position.col);
  if (!call) return null;

  const includeTargets = store.getIncludeTargetsTransitive(fileId);
  includeTargets.add(fileId);
  const local = doc.symbols.filter((symbol) => symbol.kind === "function" && symbol.name === call.name);
  const project = store.getDomainSymbolsByName("value", call.name)
    .filter((symbol) => symbol.kind === "function" && includeTargets.has(symbol.fileId));

  const scope = findInnermostScope(doc.localScopes, position.line);
  const scopeChain = collectScopeChain(doc.localScopes, scope?.scopeId || null);
  const argTypes = inferCallArgTypes(context.lineText, position.col, doc.symbols, position.line, scopeChain);
  const sorted = sortOverloads([...local, ...project], fileId, position.line, call.argIndex + 1, argTypes);
  if (sorted.length === 0) return null;

  return {
    signatures: sorted.slice(0, 12).map(toSignature),
    activeSignature: 0,
    activeParameter: call.argIndex,
  };
}
