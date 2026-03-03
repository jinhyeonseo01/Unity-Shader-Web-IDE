import type { ViewerV2SignatureHelp, ViewerV2Symbol } from "../../types";
import { IndexStore } from "../index-store";
import { collectKnownTypeSet, collectReachableFunctionCandidates } from "../semantic/intellisense-context";
import { collectScopeChain, findInnermostScope } from "../semantic/scope-graph";
import { inferCallArgTypes, sortOverloads } from "../semantic/overload-resolver";
import { splitTopLevelCommaSegments } from "../semantic/signature-utils";
import { routeQueryContext } from "../router/context-router";

function findCallContext(line: string, col: number): { name: string; argIndex: number; argCount: number } | null {
  const left = line.slice(0, Math.max(0, col - 1));
  type CallFrame = {
    name: string | null;
    commaCount: number;
    hasAnyArgToken: boolean;
  };
  const frames: CallFrame[] = [];
  let inString = false;
  let stringQuote = "";
  let escaped = false;
  let inBlockComment = false;

  for (let i = 0; i < left.length; i += 1) {
    const ch = left[i];
    const next = left[i + 1] || "";

    if (!inString && !inBlockComment && ch === "/" && next === "/") {
      break;
    }

    if (inBlockComment) {
      if (ch === "*" && next === "/") {
        inBlockComment = false;
        i += 1;
      }
      continue;
    }

    if (inString) {
      if (escaped) {
        escaped = false;
        continue;
      }
      if (ch === "\\") {
        escaped = true;
        continue;
      }
      if (ch === stringQuote) {
        inString = false;
        stringQuote = "";
      }
      continue;
    }

    if (ch === "/" && next === "*") {
      inBlockComment = true;
      i += 1;
      continue;
    }

    if (ch === "\"" || ch === "'") {
      inString = true;
      stringQuote = ch;
      escaped = false;
      continue;
    }

    if (ch === "(") {
      if (frames.length > 0) {
        frames[frames.length - 1].hasAnyArgToken = true;
      }
      const before = left.slice(0, i).trimEnd();
      const nameMatch = /([A-Za-z_][A-Za-z0-9_]*)$/.exec(before);
      frames.push({
        name: nameMatch ? nameMatch[1] : null,
        commaCount: 0,
        hasAnyArgToken: false,
      });
      continue;
    }

    if (ch === ")") {
      if (frames.length > 0) frames.pop();
      continue;
    }

    if (frames.length === 0) continue;
    const active = frames[frames.length - 1];
    if (ch === ",") {
      active.commaCount += 1;
      continue;
    }
    if (!/\s/.test(ch)) {
      active.hasAnyArgToken = true;
    }
  }

  for (let i = frames.length - 1; i >= 0; i -= 1) {
    const frame = frames[i];
    if (!frame.name) continue;
    const argIndex = frame.commaCount;
    const argCount = frame.hasAnyArgToken ? frame.commaCount + 1 : 0;
    if (!frame.hasAnyArgToken && frame.commaCount === 0) {
      return { name: frame.name, argIndex: 0, argCount: 0 };
    }
    return { name: frame.name, argIndex: Math.max(0, argIndex), argCount: Math.max(0, argCount) };
  }
  return null;
}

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
  const doc = store.getDocument(fileId);
  if (!doc) return null;
  const context = routeQueryContext(doc, position);
  if (context.kind === "Comment") return null;
  const call = findCallContext(context.lineText, position.col);
  if (!call) return null;

  const candidates = collectReachableFunctionCandidates(store, doc, call.name);

  const scope = findInnermostScope(doc.localScopes, position.line);
  const scopeChain = collectScopeChain(doc.localScopes, scope?.scopeId || null);
  const argTypes = inferCallArgTypes(context.lineText, position.col, doc.symbols, position.line, scopeChain, {
    store,
    doc,
    typeSet: collectKnownTypeSet(store, doc),
  });
  const sorted = sortOverloads(candidates, fileId, position.line, call.argCount, argTypes);
  if (sorted.length === 0) return null;

  return {
    signatures: sorted.slice(0, 12).map(toSignature),
    activeSignature: 0,
    activeParameter: call.argIndex,
  };
}
