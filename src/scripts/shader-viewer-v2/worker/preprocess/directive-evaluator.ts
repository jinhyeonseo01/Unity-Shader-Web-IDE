import type { ViewerV2BranchState } from "../../types";
import { resolveIncludeTargetFromLookup, type IncludeGraphEdge } from "../include-graph-utils";
import type { PreprocessState } from "../types";
import {
  applyActiveDefine,
  cloneActiveDefineTable,
  removeActiveDefine,
  type DefineTable,
} from "./define-table";
import { getLocalDirectiveProgram, stripLineComment } from "./directive-program-cache";

type ConditionalFrame = {
  parentState: ViewerV2BranchState;
  branchTaken: boolean;
  selectionUnresolved: boolean;
  currentState: ViewerV2BranchState;
  activeGuardExpr: string | null;
  takenExprs: string[];
};

type ParsedDefineDirective = {
  name: string;
  kind: "object" | "function";
  replacementText: string | null;
  parameters: string[] | null;
};

type EvaluateDirectiveProgramParams = {
  fileId: string;
  source: string;
  includeGraph: IncludeGraphEdge[];
  initialActiveDefineTable: DefineTable;
  externalDefineNames: Set<string>;
  expandIncludes: boolean;
  evaluateInclude?: (targetFileId: string, currentDefineTable: DefineTable) => DefineTable | null;
};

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

function isActiveBranchState(branchState: ViewerV2BranchState): boolean {
  return branchState === "active";
}

function recordLineState(params: {
  lineNo: number;
  branchState: ViewerV2BranchState;
  guardExpr: string | null;
  activeLines: Set<number>;
  inactiveLines: Set<number>;
  lineStates: PreprocessState["lineStates"];
}): void {
  const {
    lineNo,
    branchState,
    guardExpr,
    activeLines,
    inactiveLines,
    lineStates,
  } = params;
  lineStates.set(lineNo, {
    line: lineNo,
    branchState,
    guardExpr,
  });
  if (branchState === "active") activeLines.add(lineNo);
  else if (branchState === "inactive") inactiveLines.add(lineNo);
}

function parseDefineDirective(body: string): ParsedDefineDirective | null {
  const match = /^([A-Za-z_][A-Za-z0-9_]*)(.*)$/.exec(String(body || "").trim());
  if (!match) return null;
  const name = match[1];
  const tail = match[2] || "";
  if (!tail.startsWith("(")) {
    const replacementText = tail.trim();
    return {
      name,
      kind: "object",
      replacementText: replacementText || null,
      parameters: null,
    };
  }

  const closeIdx = tail.indexOf(")");
  if (closeIdx < 0) {
    const replacementText = tail.trim();
    return {
      name,
      kind: "object",
      replacementText: replacementText || null,
      parameters: null,
    };
  }

  const rawParams = tail.slice(1, closeIdx).trim();
  const parameters = rawParams
    ? rawParams.split(",").map((item) => item.trim()).filter(Boolean)
    : [];
  const replacementText = tail.slice(closeIdx + 1).trim();
  return {
    name,
    kind: "function",
    replacementText: replacementText || null,
    parameters,
  };
}

export function evaluateIfExpression(rawExpr: string, defines: Set<string>): boolean {
  const expr = String(rawExpr || "").trim();
  if (!expr) return false;

  const normalized = expr
    .replace(/defined\s*\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)/g, (_, name) => (defines.has(name) ? "1" : "0"))
    .replace(/\b([A-Za-z_][A-Za-z0-9_]*)\b/g, (_, name) => (defines.has(name) ? "1" : "0"));

  function unwrapOuterParens(value: string): string {
    let next = String(value || "").trim();
    while (next.startsWith("(") && next.endsWith(")")) {
      let depth = 0;
      let fullyWrapped = true;
      for (let index = 0; index < next.length; index += 1) {
        const ch = next[index];
        if (ch === "(") depth += 1;
        else if (ch === ")") depth -= 1;
        if (depth === 0 && index < next.length - 1) {
          fullyWrapped = false;
          break;
        }
        if (depth < 0) {
          fullyWrapped = false;
          break;
        }
      }
      if (!fullyWrapped || depth !== 0) break;
      next = next.slice(1, -1).trim();
    }
    return next;
  }

  function splitTopLevel(value: string, operator: "||" | "&&"): string[] | null {
    const parts: string[] = [];
    let depth = 0;
    let segmentStart = 0;
    for (let index = 0; index < value.length; index += 1) {
      const ch = value[index];
      if (ch === "(") {
        depth += 1;
        continue;
      }
      if (ch === ")") {
        depth = Math.max(0, depth - 1);
        continue;
      }
      if (depth === 0 && value.slice(index, index + operator.length) === operator) {
        parts.push(value.slice(segmentStart, index).trim());
        segmentStart = index + operator.length;
        index += operator.length - 1;
      }
    }
    if (parts.length === 0) return null;
    parts.push(value.slice(segmentStart).trim());
    return parts;
  }

  function evaluateNormalizedClause(rawClause: string): boolean {
    const clause = unwrapOuterParens(rawClause);
    if (!clause) return false;

    const orParts = splitTopLevel(clause, "||");
    if (orParts) {
      return orParts.some((part) => evaluateNormalizedClause(part));
    }

    const andParts = splitTopLevel(clause, "&&");
    if (andParts) {
      return andParts.every((part) => evaluateNormalizedClause(part));
    }

    let cursor = 0;
    let negationCount = 0;
    while (cursor < clause.length) {
      const ch = clause[cursor];
      if (/\s/.test(ch)) {
        cursor += 1;
        continue;
      }
      if (ch !== "!") break;
      negationCount += 1;
      cursor += 1;
    }
    if (negationCount > 0) {
      const inner = clause.slice(cursor).trim();
      const value = evaluateNormalizedClause(inner);
      return negationCount % 2 === 1 ? !value : value;
    }

    if (/^\d+$/.test(clause)) {
      return Number(clause) !== 0;
    }

    return true;
  }

  return evaluateNormalizedClause(normalized);
}

function collectReferencedMacroNames(rawExpr: string): string[] {
  const out = new Set<string>();
  const source = String(rawExpr || "");
  source.replace(/defined\s*\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)/g, (_match, name) => {
    out.add(String(name || "").trim());
    return " ";
  });
  const scrubbed = source.replace(/defined\s*\(\s*[A-Za-z_][A-Za-z0-9_]*\s*\)/g, " ");
  for (const match of scrubbed.matchAll(/\b([A-Za-z_][A-Za-z0-9_]*)\b/g)) {
    const name = String(match[1] || "").trim();
    if (!name || name === "defined") continue;
    out.add(name);
  }
  return [...out];
}

function isIncludeSensitiveUnknownConditional(params: {
  parentState: ViewerV2BranchState;
  referencedMacroNames: string[];
  defines: Set<string>;
  expandIncludes: boolean;
  activeEarlierIncludeCount: number;
}): boolean {
  if (params.parentState !== "active") return false;
  if (params.expandIncludes) return false;
  if (params.activeEarlierIncludeCount <= 0) return false;
  return params.referencedMacroNames.some((name) => !params.defines.has(name));
}

function resolveConditionalBranchState(params: {
  parentState: ViewerV2BranchState;
  rawExpr: string;
  referencedMacroNames: string[];
  defines: Set<string>;
  expandIncludes: boolean;
  activeEarlierIncludeCount: number;
}): ViewerV2BranchState {
  if (params.parentState === "inactive") return "inactive";
  if (params.parentState === "unknown") return "unknown";
  if (isIncludeSensitiveUnknownConditional(params)) return "unknown";
  return toBranchState(evaluateIfExpression(params.rawExpr, params.defines));
}

function resolveElseBranchState(frame: ConditionalFrame): ViewerV2BranchState {
  if (frame.parentState === "inactive") return "inactive";
  if (frame.parentState === "unknown") return "unknown";
  if (frame.selectionUnresolved) return "unknown";
  return frame.branchTaken ? "inactive" : "active";
}

function finalizeBranchFrames(
  lineStates: PreprocessState["lineStates"],
  lineCount: number,
): PreprocessState["branchFrames"] {
  const branchFrames: PreprocessState["branchFrames"] = [];
  let rangeStart = 1;
  let previous = lineStates.get(1) || {
    line: 1,
    branchState: "active" as const,
    guardExpr: null,
  };
  for (let lineNo = 2; lineNo <= lineCount; lineNo += 1) {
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
  if (lineCount > 0) {
    branchFrames.push({
      startLine: rangeStart,
      endLine: lineCount,
      directive: "region",
      guardExpr: previous.guardExpr,
      branchState: previous.branchState,
    });
  }
  return branchFrames;
}

export function evaluateDirectiveProgram(params: EvaluateDirectiveProgramParams): PreprocessState {
  const program = getLocalDirectiveProgram({
    fileId: params.fileId,
    source: params.source,
    includeGraph: params.includeGraph,
  });
  const activeLines = new Set<number>();
  const inactiveLines = new Set<number>();
  const includeDirectives: PreprocessState["includeDirectives"] = [];
  const lineStates: PreprocessState["lineStates"] = new Map();

  let activeDefineTable = cloneActiveDefineTable(params.initialActiveDefineTable);
  let defines = new Set<string>(activeDefineTable.keys());
  const stack: ConditionalFrame[] = [];
  let currentBranchState: ViewerV2BranchState = "active";
  let hasUnbalancedConditionals = false;
  let currentGuardExpr: string | null = null;
  let activeEarlierIncludeCount = 0;

  const refreshCurrentGuardExpr = (): string | null => {
    currentGuardExpr = mergeGuardExpr(stack);
    return currentGuardExpr;
  };

  const recordCurrentLineState = (
    lineNo: number,
    branchState = currentBranchState,
    guardExpr = currentGuardExpr,
  ): void => {
    recordLineState({
      lineNo,
      branchState,
      guardExpr,
      activeLines,
      inactiveLines,
      lineStates,
    });
  };

  for (let lineNo = 1; lineNo <= program.lines.length; lineNo += 1) {
    const raw = program.lines[lineNo - 1] || "";
    const text = stripLineComment(raw).trim();
    const directive = /^#\s*([A-Za-z_][A-Za-z0-9_]*)(?:\s+(.*))?$/.exec(text);
    if (!directive) {
      recordCurrentLineState(lineNo);
      continue;
    }

    const keyword = directive[1];
    const body = String(directive[2] || "").trim();
    const lowered = keyword.toLowerCase();

    if (lowered === "define") {
      const guardExpr = currentGuardExpr;
      recordCurrentLineState(lineNo, currentBranchState, guardExpr);
      if (!isActiveBranchState(currentBranchState)) continue;
      const parsed = parseDefineDirective(body);
      if (!parsed) continue;
      applyActiveDefine(activeDefineTable, defines, {
        name: parsed.name,
        source: "directive",
        kind: parsed.kind,
        originFileId: params.fileId,
        line: lineNo,
        guardExpr,
        replacementText: parsed.replacementText,
        parameters: parsed.parameters,
      });
      continue;
    }

    if (lowered === "undef") {
      const guardExpr = currentGuardExpr;
      recordCurrentLineState(lineNo, currentBranchState, guardExpr);
      if (!isActiveBranchState(currentBranchState)) continue;
      const match = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(body);
      if (match) removeActiveDefine(activeDefineTable, defines, match[1]);
      continue;
    }

    if (lowered === "include" || lowered === "include_with_pragmas") {
      const guardExpr = currentGuardExpr;
      const includeActive = isActiveBranchState(currentBranchState);
      const includeMatch = /(?:"([^"]+)"|<([^>]+)>)/.exec(body);
      const literal = (includeMatch?.[1] || includeMatch?.[2] || "").trim();
      const targetFileId = includeActive
        ? resolveIncludeTargetFromLookup(program.includeLookup, { line: lineNo, col: 1 }, literal)
        : null;
      includeDirectives.push({
        line: lineNo,
        literal,
        kind: lowered === "include_with_pragmas" ? "include_with_pragmas" : "include",
        active: includeActive,
        targetFileId,
      });
      recordCurrentLineState(lineNo, currentBranchState, guardExpr);
      if (includeActive) {
        activeEarlierIncludeCount += 1;
      }
      if (
        includeActive
        && params.expandIncludes
        && targetFileId
        && typeof params.evaluateInclude === "function"
      ) {
        const nextDefineTable = params.evaluateInclude(targetFileId, activeDefineTable);
        if (nextDefineTable) {
          activeDefineTable = cloneActiveDefineTable(nextDefineTable);
          defines = new Set<string>(activeDefineTable.keys());
        }
      }
      continue;
    }

    if (lowered === "ifdef") {
      const name = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(body)?.[1] || "";
      const guardExpr = normalizeGuardExpr(`defined(${name})`);
      const branchState = resolveConditionalBranchState({
        parentState: currentBranchState,
        rawExpr: `defined(${name})`,
        referencedMacroNames: name ? [name] : [],
        defines,
        expandIncludes: params.expandIncludes,
        activeEarlierIncludeCount,
      });
      stack.push({
        parentState: currentBranchState,
        branchTaken: branchState === "active",
        selectionUnresolved: branchState === "unknown",
        currentState: branchState,
        activeGuardExpr: guardExpr,
        takenExprs: guardExpr ? [guardExpr] : [],
      });
      currentBranchState = branchState;
      recordCurrentLineState(lineNo, branchState, refreshCurrentGuardExpr());
      continue;
    }

    if (lowered === "ifndef") {
      const name = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(body)?.[1] || "";
      const guardExpr = normalizeGuardExpr(`!defined(${name})`);
      const branchState = resolveConditionalBranchState({
        parentState: currentBranchState,
        rawExpr: `!defined(${name})`,
        referencedMacroNames: name ? [name] : [],
        defines,
        expandIncludes: params.expandIncludes,
        activeEarlierIncludeCount,
      });
      stack.push({
        parentState: currentBranchState,
        branchTaken: branchState === "active",
        selectionUnresolved: branchState === "unknown",
        currentState: branchState,
        activeGuardExpr: guardExpr,
        takenExprs: guardExpr ? [guardExpr] : [],
      });
      currentBranchState = branchState;
      recordCurrentLineState(lineNo, branchState, refreshCurrentGuardExpr());
      continue;
    }

    if (lowered === "if") {
      const guardExpr = normalizeGuardExpr(body) || "0";
      const branchState = resolveConditionalBranchState({
        parentState: currentBranchState,
        rawExpr: body,
        referencedMacroNames: collectReferencedMacroNames(body),
        defines,
        expandIncludes: params.expandIncludes,
        activeEarlierIncludeCount,
      });
      stack.push({
        parentState: currentBranchState,
        branchTaken: branchState === "active",
        selectionUnresolved: branchState === "unknown",
        currentState: branchState,
        activeGuardExpr: guardExpr,
        takenExprs: [guardExpr],
      });
      currentBranchState = branchState;
      recordCurrentLineState(lineNo, branchState, refreshCurrentGuardExpr());
      continue;
    }

    if (lowered === "elif") {
      const frame = stack[stack.length - 1];
      if (!frame) {
        hasUnbalancedConditionals = true;
        recordCurrentLineState(lineNo);
        continue;
      }
      const guardExpr = normalizeGuardExpr(body) || "0";
      frame.activeGuardExpr = guardExpr;
      if (!frame.takenExprs.includes(guardExpr)) {
        frame.takenExprs.push(guardExpr);
      }
      const branchState = frame.selectionUnresolved
        ? "unknown"
        : frame.branchTaken
          ? "inactive"
          : resolveConditionalBranchState({
              parentState: frame.parentState,
              rawExpr: body,
              referencedMacroNames: collectReferencedMacroNames(body),
              defines,
              expandIncludes: params.expandIncludes,
              activeEarlierIncludeCount,
            });
      frame.currentState = branchState;
      if (branchState === "active") {
        frame.branchTaken = true;
      }
      if (branchState === "unknown") {
        frame.selectionUnresolved = true;
      }
      currentBranchState = frame.currentState;
      recordCurrentLineState(lineNo, frame.currentState, refreshCurrentGuardExpr());
      continue;
    }

    if (lowered === "else") {
      const frame = stack[stack.length - 1];
      if (!frame) {
        hasUnbalancedConditionals = true;
        recordCurrentLineState(lineNo);
        continue;
      }
      const fallbackGuard = frame.takenExprs.length > 0
        ? `!(${frame.takenExprs.join(" || ")})`
        : null;
      frame.activeGuardExpr = normalizeGuardExpr(fallbackGuard);
      frame.currentState = resolveElseBranchState(frame);
      if (frame.currentState === "active") {
        frame.branchTaken = true;
      }
      currentBranchState = frame.currentState;
      recordCurrentLineState(lineNo, frame.currentState, refreshCurrentGuardExpr());
      continue;
    }

    if (lowered === "endif") {
      recordCurrentLineState(lineNo);
      const frame = stack.pop();
      if (!frame) {
        hasUnbalancedConditionals = true;
        continue;
      }
      currentBranchState = frame.parentState;
      refreshCurrentGuardExpr();
      continue;
    }

    recordCurrentLineState(lineNo);
  }

  if (stack.length > 0) {
    hasUnbalancedConditionals = true;
  }

  return {
    activeLines,
    inactiveLines,
    externalDefines: new Set(params.externalDefineNames),
    defines: new Set(activeDefineTable.keys()),
    activeDefineTable,
    includeDirectives,
    hasUnbalancedConditionals,
    branchFrames: finalizeBranchFrames(lineStates, program.lines.length),
    lineStates,
  };
}
