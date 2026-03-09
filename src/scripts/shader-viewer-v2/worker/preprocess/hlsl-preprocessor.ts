import type { PreprocessState } from "../types";
import { maskCommentsPreserveLayout } from "../semantic/text-mask";
import { buildIncludeLookup, resolveIncludeTargetFromLookup, type IncludeGraphEdge } from "../include-graph-utils";

type ConditionalFrame = {
  parentActive: boolean;
  branchTaken: boolean;
  currentActive: boolean;
  activeGuardExpr: string | null;
  takenExprs: string[];
};

function stripLineComment(line: string): string {
  const idx = line.indexOf("//");
  return idx >= 0 ? line.slice(0, idx) : line;
}

function normalizeGuardExpr(expr: string | null | undefined): string | null {
  const normalized = String(expr || "").trim().replace(/\s+/g, " ");
  return normalized ? normalized : null;
}

function mergeGuardExpr(stack: ConditionalFrame[]): string | null {
  const clauses = stack.map((item) => item.activeGuardExpr).filter((item): item is string => Boolean(item));
  if (clauses.length === 0) return null;
  return clauses.join(" && ");
}

function toBranchState(active: boolean): "active" | "inactive" {
  return active ? "active" : "inactive";
}

function evaluateIfExpression(rawExpr: string, defines: Set<string>): boolean {
  const expr = String(rawExpr || "").trim();
  if (!expr) return false;
  if (/^\d+$/.test(expr)) return Number(expr) !== 0;

  const normalized = expr
    .replace(/defined\s*\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)/g, (_, name) => (defines.has(name) ? "1" : "0"))
    .replace(/\b([A-Za-z_][A-Za-z0-9_]*)\b/g, (_, name) => (defines.has(name) ? "1" : "0"));

  const tokens = normalized.match(/!|\|\||&&|\(|\)|\d+/g) || [];
  let cursor = 0;

  function parsePrimary(): boolean {
    const token = tokens[cursor] || "";
    if (token === "(") {
      cursor += 1;
      const value = parseOr();
      if (tokens[cursor] === ")") cursor += 1;
      return value;
    }
    if (/^\d+$/.test(token)) {
      cursor += 1;
      return Number(token) !== 0;
    }
    cursor += 1;
    return false;
  }

  function parseNot(): boolean {
    if (tokens[cursor] === "!") {
      cursor += 1;
      return !parseNot();
    }
    return parsePrimary();
  }

  function parseAnd(): boolean {
    let value = parseNot();
    while (tokens[cursor] === "&&") {
      cursor += 1;
      value = value && parseNot();
    }
    return value;
  }

  function parseOr(): boolean {
    let value = parseAnd();
    while (tokens[cursor] === "||") {
      cursor += 1;
      value = value || parseAnd();
    }
    return value;
  }

  return parseOr();
}

export function preprocessHlslSource(params: {
  fileId: string;
  source: string;
  includeGraph?: IncludeGraphEdge[];
  externalDefines?: Iterable<string>;
}): PreprocessState {
  const lines = maskCommentsPreserveLayout(params.source).split("\n");
  const activeLines = new Set<number>();
  const inactiveLines = new Set<number>();
  const includeGraph = params.includeGraph || [];
  const includeLookup = buildIncludeLookup(includeGraph, params.fileId);
  const externalDefines = new Set<string>(params.externalDefines || []);
  const defines = new Set<string>(externalDefines);
  const includeDirectives: PreprocessState["includeDirectives"] = [];
  const lineStates: PreprocessState["lineStates"] = new Map();
  const branchFrames: PreprocessState["branchFrames"] = [];

  const stack: ConditionalFrame[] = [];
  let currentActive = true;
  let hasUnbalancedConditionals = false;

  for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
    const raw = lines[lineNo - 1] || "";
    const text = stripLineComment(raw).trim();
    const directive = /^#\s*([A-Za-z_][A-Za-z0-9_]*)(?:\s+(.*))?$/.exec(text);
    lineStates.set(lineNo, {
      line: lineNo,
      branchState: toBranchState(currentActive),
      guardExpr: mergeGuardExpr(stack),
    });
    if (!directive) {
      if (currentActive) activeLines.add(lineNo);
      else inactiveLines.add(lineNo);
      continue;
    }

    const keyword = directive[1];
    const body = String(directive[2] || "").trim();
    const lowered = keyword.toLowerCase();
    if (currentActive) activeLines.add(lineNo);
    else inactiveLines.add(lineNo);

    if (lowered === "define") {
      if (!currentActive) continue;
      const match = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(body);
      if (match) defines.add(match[1]);
      continue;
    }
    if (lowered === "undef") {
      if (!currentActive) continue;
      const match = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(body);
      if (match) defines.delete(match[1]);
      continue;
    }
    if (lowered === "include" || lowered === "include_with_pragmas") {
      const includeMatch = /(?:"([^"]+)"|<([^>]+)>)/.exec(body);
      const literal = (includeMatch?.[1] || includeMatch?.[2] || "").trim();
      includeDirectives.push({
        line: lineNo,
        literal,
        kind: lowered === "include_with_pragmas" ? "include_with_pragmas" : "include",
        active: currentActive,
        targetFileId: currentActive
          ? resolveIncludeTargetFromLookup(includeLookup, { line: lineNo, col: 1 }, literal)
          : null,
      });
      continue;
    }
    if (lowered === "ifdef") {
      const name = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(body)?.[1] || "";
      const guardExpr = normalizeGuardExpr(`defined(${name})`);
      const branchActive: boolean = currentActive && defines.has(name);
      stack.push({
        parentActive: currentActive,
        branchTaken: branchActive,
        currentActive: branchActive,
        activeGuardExpr: guardExpr,
        takenExprs: guardExpr ? [guardExpr] : [],
      });
      currentActive = branchActive;
      continue;
    }
    if (lowered === "ifndef") {
      const name = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(body)?.[1] || "";
      const guardExpr = normalizeGuardExpr(`!defined(${name})`);
      const branchActive: boolean = currentActive && !defines.has(name);
      stack.push({
        parentActive: currentActive,
        branchTaken: branchActive,
        currentActive: branchActive,
        activeGuardExpr: guardExpr,
        takenExprs: guardExpr ? [guardExpr] : [],
      });
      currentActive = branchActive;
      continue;
    }
    if (lowered === "if") {
      const guardExpr = normalizeGuardExpr(body) || "0";
      const value = evaluateIfExpression(body, defines);
      const branchActive: boolean = currentActive && value;
      stack.push({
        parentActive: currentActive,
        branchTaken: branchActive,
        currentActive: branchActive,
        activeGuardExpr: guardExpr,
        takenExprs: [guardExpr],
      });
      currentActive = branchActive;
      continue;
    }
    if (lowered === "elif") {
      const frame = stack[stack.length - 1];
      if (!frame) {
        hasUnbalancedConditionals = true;
        continue;
      }
      const guardExpr = normalizeGuardExpr(body) || "0";
      frame.activeGuardExpr = guardExpr;
      if (!frame.takenExprs.includes(guardExpr)) {
        frame.takenExprs.push(guardExpr);
      }
      if (!frame.parentActive || frame.branchTaken) {
        frame.currentActive = false;
        currentActive = false;
        continue;
      }
      const branchActive = evaluateIfExpression(body, defines);
      frame.currentActive = frame.parentActive && branchActive;
      if (frame.currentActive) frame.branchTaken = true;
      currentActive = frame.currentActive;
      continue;
    }
    if (lowered === "else") {
      const frame = stack[stack.length - 1];
      if (!frame) {
        hasUnbalancedConditionals = true;
        continue;
      }
      const fallbackGuard = frame.takenExprs.length > 0
        ? `!(${frame.takenExprs.join(" || ")})`
        : null;
      frame.activeGuardExpr = normalizeGuardExpr(fallbackGuard);
      frame.currentActive = frame.parentActive && !frame.branchTaken;
      frame.branchTaken = true;
      currentActive = frame.currentActive;
      continue;
    }
    if (lowered === "endif") {
      const frame = stack.pop();
      if (!frame) {
        hasUnbalancedConditionals = true;
        continue;
      }
      currentActive = frame.parentActive;
      continue;
    }
  }

  if (stack.length > 0) {
    hasUnbalancedConditionals = true;
  }

  let rangeStart = 1;
  let previous = lineStates.get(1) || {
    line: 1,
    branchState: "active" as const,
    guardExpr: null,
  };
  for (let lineNo = 2; lineNo <= lines.length; lineNo += 1) {
    const state = lineStates.get(lineNo);
    if (!state) continue;
    if (state.branchState === previous.branchState && state.guardExpr === previous.guardExpr) {
      continue;
    }
    branchFrames.push({
      startLine: rangeStart,
      endLine: lineNo - 1,
      directive: "region",
      guardExpr: previous.guardExpr,
      branchState: previous.branchState,
    });
    rangeStart = lineNo;
    previous = state;
  }
  if (lines.length > 0) {
    branchFrames.push({
      startLine: rangeStart,
      endLine: lines.length,
      directive: "region",
      guardExpr: previous.guardExpr,
      branchState: previous.branchState,
    });
  }

  return {
    activeLines,
    inactiveLines,
    externalDefines,
    defines,
    includeDirectives,
    hasUnbalancedConditionals,
    branchFrames,
    lineStates,
  };
}
