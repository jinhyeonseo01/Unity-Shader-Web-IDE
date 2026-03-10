import type { PreprocessActiveDefine, PreprocessState } from "../types";
import { maskCommentsPreserveLayout } from "../semantic/text-mask";
import { buildIncludeLookup, resolveIncludeTargetFromLookup, type IncludeGraphEdge, type IncludeLookup } from "../include-graph-utils";

type ConditionalFrame = {
  parentActive: boolean;
  branchTaken: boolean;
  currentActive: boolean;
  activeGuardExpr: string | null;
  takenExprs: string[];
};

type ParsedDefineDirective = {
  name: string;
  kind: "object" | "function";
  replacementText: string | null;
  parameters: string[] | null;
};

type LocalDirectiveProgram = {
  fileId: string;
  sourceHash: string;
  lines: string[];
  includeLookup: IncludeLookup;
};

type DefineTable = Map<string, PreprocessActiveDefine>;

type EvaluateDirectiveProgramParams = {
  fileId: string;
  source: string;
  includeGraph: IncludeGraphEdge[];
  initialActiveDefineTable: DefineTable;
  externalDefineNames: Set<string>;
  expandIncludes: boolean;
  evaluateInclude?: (targetFileId: string, currentDefineTable: DefineTable) => DefineTable | null;
};

const MAX_PREPROCESS_CACHE_ENTRIES = 320;
const localDirectiveProgramCache = new Map<string, LocalDirectiveProgram>();
const compositeSummaryCache = new Map<string, PreprocessState>();

function hashString(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return `h${(hash >>> 0).toString(16)}`;
}

function trimCache<K, V>(cache: Map<K, V>): void {
  while (cache.size > MAX_PREPROCESS_CACHE_ENTRIES) {
    const firstKey = cache.keys().next().value;
    if (firstKey === undefined) break;
    cache.delete(firstKey);
  }
}

function setBoundedCacheEntry<K, V>(cache: Map<K, V>, key: K, value: V): void {
  cache.set(key, value);
  trimCache(cache);
}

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

function recordLineState(params: {
  lineNo: number;
  active: boolean;
  guardExpr: string | null;
  activeLines: Set<number>;
  inactiveLines: Set<number>;
  lineStates: PreprocessState["lineStates"];
}): void {
  const {
    lineNo,
    active,
    guardExpr,
    activeLines,
    inactiveLines,
    lineStates,
  } = params;
  lineStates.set(lineNo, {
    line: lineNo,
    branchState: toBranchState(active),
    guardExpr,
  });
  if (active) activeLines.add(lineNo);
  else inactiveLines.add(lineNo);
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

function cloneActiveDefineTable(table: DefineTable): DefineTable {
  const next: DefineTable = new Map();
  for (const [name, descriptor] of table) {
    next.set(name, {
      ...descriptor,
      parameters: descriptor.parameters ? [...descriptor.parameters] : null,
    });
  }
  return next;
}

function clonePreprocessState(state: PreprocessState): PreprocessState {
  return {
    activeLines: new Set(state.activeLines),
    inactiveLines: new Set(state.inactiveLines),
    externalDefines: new Set(state.externalDefines),
    defines: new Set(state.defines),
    activeDefineTable: cloneActiveDefineTable(state.activeDefineTable),
    includeDirectives: state.includeDirectives.map((item) => ({ ...item })),
    hasUnbalancedConditionals: state.hasUnbalancedConditionals,
    branchFrames: state.branchFrames.map((item) => ({ ...item })),
    lineStates: new Map([...state.lineStates.entries()].map(([line, value]) => [line, { ...value }])),
  };
}

function fingerprintIncludeGraphForFile(includeGraph: IncludeGraphEdge[], fileId: string): string {
  const relevant = (includeGraph || [])
    .filter((edge) => String(edge.sourceFileId || edge.fileId || "").trim() === fileId)
    .map((edge) => [
      String(edge.kind || ""),
      String(edge.literal || ""),
      String(edge.target || ""),
      Number(edge.range?.start?.line || 0),
      Number(edge.range?.start?.col || 0),
      Number(edge.range?.end?.line || 0),
      Number(edge.range?.end?.col || 0),
    ].join(":"));
  return relevant.join("|");
}

function getLocalDirectiveProgram(params: {
  fileId: string;
  source: string;
  includeGraph: IncludeGraphEdge[];
}): LocalDirectiveProgram {
  const normalizedSource = params.source.replace(/\r\n/g, "\n");
  const sourceHash = hashString(normalizedSource);
  const includeFingerprint = fingerprintIncludeGraphForFile(params.includeGraph, params.fileId);
  const cacheKey = `${params.fileId}\u0000${sourceHash}\u0000${includeFingerprint}`;
  const cached = localDirectiveProgramCache.get(cacheKey);
  if (cached) {
    return cached;
  }
  const next: LocalDirectiveProgram = {
    fileId: params.fileId,
    sourceHash,
    lines: maskCommentsPreserveLayout(normalizedSource).split("\n"),
    includeLookup: buildIncludeLookup(params.includeGraph || [], params.fileId),
  };
  setBoundedCacheEntry(localDirectiveProgramCache, cacheKey, next);
  return next;
}

function applyActiveDefine(
  activeDefineTable: DefineTable,
  defines: Set<string>,
  descriptor: PreprocessActiveDefine,
): void {
  const name = String(descriptor.name || "").trim();
  if (!name) return;
  activeDefineTable.set(name, {
    ...descriptor,
    name,
    parameters: descriptor.parameters ? [...descriptor.parameters] : null,
  });
  defines.add(name);
}

function removeActiveDefine(
  activeDefineTable: DefineTable,
  defines: Set<string>,
  name: string,
): void {
  const normalized = String(name || "").trim();
  if (!normalized) return;
  activeDefineTable.delete(normalized);
  defines.delete(normalized);
}

function createInitialDefineState(externalDefines: Iterable<string> | null | undefined): {
  externalDefineNames: Set<string>;
  activeDefineTable: DefineTable;
} {
  const externalDefineNames = new Set<string>();
  const activeDefineTable: DefineTable = new Map();
  const defines = new Set<string>();
  for (const rawDefine of externalDefines || []) {
    const name = String(rawDefine || "").trim();
    if (!name) continue;
    externalDefineNames.add(name);
    applyActiveDefine(activeDefineTable, defines, {
      name,
      source: "external",
      kind: "external",
      originFileId: null,
      line: null,
      guardExpr: null,
      replacementText: null,
      parameters: null,
    });
  }
  return {
    externalDefineNames,
    activeDefineTable,
  };
}

function fingerprintActiveDefineTable(activeDefineTable: DefineTable): string {
  return [...activeDefineTable.entries()]
    .sort(([left], [right]) => left.localeCompare(right, "en", { sensitivity: "base" }))
    .map(([, descriptor]) => [
      descriptor.name,
      descriptor.source,
      descriptor.kind,
      descriptor.originFileId || "",
      descriptor.line ?? "",
      descriptor.guardExpr || "",
      descriptor.replacementText || "",
      descriptor.parameters?.join(",") || "",
    ].join("|"))
    .join("\u001f");
}

function evaluateIfExpression(rawExpr: string, defines: Set<string>): boolean {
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

    // Unsupported comparison/arithmetic fragments fail open to true,
    // but only for the fragment itself. Surrounding logical operators
    // continue to be evaluated by the supported boolean grammar.
    return true;
  }

  return evaluateNormalizedClause(normalized);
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

function evaluateDirectiveProgram(params: EvaluateDirectiveProgramParams): PreprocessState {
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
  let currentActive = true;
  let hasUnbalancedConditionals = false;

  for (let lineNo = 1; lineNo <= program.lines.length; lineNo += 1) {
    const raw = program.lines[lineNo - 1] || "";
    const text = stripLineComment(raw).trim();
    const directive = /^#\s*([A-Za-z_][A-Za-z0-9_]*)(?:\s+(.*))?$/.exec(text);
    if (!directive) {
      recordLineState({
        lineNo,
        active: currentActive,
        guardExpr: mergeGuardExpr(stack),
        activeLines,
        inactiveLines,
        lineStates,
      });
      continue;
    }

    const keyword = directive[1];
    const body = String(directive[2] || "").trim();
    const lowered = keyword.toLowerCase();

    if (lowered === "define") {
      const guardExpr = mergeGuardExpr(stack);
      recordLineState({
        lineNo,
        active: currentActive,
        guardExpr,
        activeLines,
        inactiveLines,
        lineStates,
      });
      if (!currentActive) continue;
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
      const guardExpr = mergeGuardExpr(stack);
      recordLineState({
        lineNo,
        active: currentActive,
        guardExpr,
        activeLines,
        inactiveLines,
        lineStates,
      });
      if (!currentActive) continue;
      const match = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(body);
      if (match) removeActiveDefine(activeDefineTable, defines, match[1]);
      continue;
    }

    if (lowered === "include" || lowered === "include_with_pragmas") {
      const guardExpr = mergeGuardExpr(stack);
      const includeMatch = /(?:"([^"]+)"|<([^>]+)>)/.exec(body);
      const literal = (includeMatch?.[1] || includeMatch?.[2] || "").trim();
      const targetFileId = currentActive
        ? resolveIncludeTargetFromLookup(program.includeLookup, { line: lineNo, col: 1 }, literal)
        : null;
      includeDirectives.push({
        line: lineNo,
        literal,
        kind: lowered === "include_with_pragmas" ? "include_with_pragmas" : "include",
        active: currentActive,
        targetFileId,
      });
      recordLineState({
        lineNo,
        active: currentActive,
        guardExpr,
        activeLines,
        inactiveLines,
        lineStates,
      });
      if (
        currentActive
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
      const branchActive = currentActive && defines.has(name);
      stack.push({
        parentActive: currentActive,
        branchTaken: branchActive,
        currentActive: branchActive,
        activeGuardExpr: guardExpr,
        takenExprs: guardExpr ? [guardExpr] : [],
      });
      currentActive = branchActive;
      recordLineState({
        lineNo,
        active: branchActive,
        guardExpr: mergeGuardExpr(stack),
        activeLines,
        inactiveLines,
        lineStates,
      });
      continue;
    }

    if (lowered === "ifndef") {
      const name = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(body)?.[1] || "";
      const guardExpr = normalizeGuardExpr(`!defined(${name})`);
      const branchActive = currentActive && !defines.has(name);
      stack.push({
        parentActive: currentActive,
        branchTaken: branchActive,
        currentActive: branchActive,
        activeGuardExpr: guardExpr,
        takenExprs: guardExpr ? [guardExpr] : [],
      });
      currentActive = branchActive;
      recordLineState({
        lineNo,
        active: branchActive,
        guardExpr: mergeGuardExpr(stack),
        activeLines,
        inactiveLines,
        lineStates,
      });
      continue;
    }

    if (lowered === "if") {
      const guardExpr = normalizeGuardExpr(body) || "0";
      const branchActive = currentActive && evaluateIfExpression(body, defines);
      stack.push({
        parentActive: currentActive,
        branchTaken: branchActive,
        currentActive: branchActive,
        activeGuardExpr: guardExpr,
        takenExprs: [guardExpr],
      });
      currentActive = branchActive;
      recordLineState({
        lineNo,
        active: branchActive,
        guardExpr: mergeGuardExpr(stack),
        activeLines,
        inactiveLines,
        lineStates,
      });
      continue;
    }

    if (lowered === "elif") {
      const frame = stack[stack.length - 1];
      if (!frame) {
        hasUnbalancedConditionals = true;
        recordLineState({
          lineNo,
          active: currentActive,
          guardExpr: mergeGuardExpr(stack),
          activeLines,
          inactiveLines,
          lineStates,
        });
        continue;
      }
      const guardExpr = normalizeGuardExpr(body) || "0";
      frame.activeGuardExpr = guardExpr;
      if (!frame.takenExprs.includes(guardExpr)) {
        frame.takenExprs.push(guardExpr);
      }
      const branchActive = frame.parentActive && !frame.branchTaken && evaluateIfExpression(body, defines);
      frame.currentActive = branchActive;
      if (branchActive) {
        frame.branchTaken = true;
      }
      currentActive = frame.currentActive;
      recordLineState({
        lineNo,
        active: frame.currentActive,
        guardExpr: mergeGuardExpr(stack),
        activeLines,
        inactiveLines,
        lineStates,
      });
      continue;
    }

    if (lowered === "else") {
      const frame = stack[stack.length - 1];
      if (!frame) {
        hasUnbalancedConditionals = true;
        recordLineState({
          lineNo,
          active: currentActive,
          guardExpr: mergeGuardExpr(stack),
          activeLines,
          inactiveLines,
          lineStates,
        });
        continue;
      }
      const fallbackGuard = frame.takenExprs.length > 0
        ? `!(${frame.takenExprs.join(" || ")})`
        : null;
      frame.activeGuardExpr = normalizeGuardExpr(fallbackGuard);
      frame.currentActive = frame.parentActive && !frame.branchTaken;
      frame.branchTaken = true;
      currentActive = frame.currentActive;
      recordLineState({
        lineNo,
        active: frame.currentActive,
        guardExpr: mergeGuardExpr(stack),
        activeLines,
        inactiveLines,
        lineStates,
      });
      continue;
    }

    if (lowered === "endif") {
      recordLineState({
        lineNo,
        active: currentActive,
        guardExpr: mergeGuardExpr(stack),
        activeLines,
        inactiveLines,
        lineStates,
      });
      const frame = stack.pop();
      if (!frame) {
        hasUnbalancedConditionals = true;
        continue;
      }
      currentActive = frame.parentActive;
      continue;
    }

    recordLineState({
      lineNo,
      active: currentActive,
      guardExpr: mergeGuardExpr(stack),
      activeLines,
      inactiveLines,
      lineStates,
    });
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

export function preprocessHlslSource(params: {
  fileId: string;
  source: string;
  includeGraph?: IncludeGraphEdge[];
  externalDefines?: Iterable<string>;
}): PreprocessState {
  const { externalDefineNames, activeDefineTable } = createInitialDefineState(params.externalDefines);
  return evaluateDirectiveProgram({
    fileId: params.fileId,
    source: params.source,
    includeGraph: params.includeGraph || [],
    initialActiveDefineTable: activeDefineTable,
    externalDefineNames,
    expandIncludes: false,
  });
}

export function preprocessHlslSourceComposite(params: {
  fileId: string;
  source: string;
  includeGraph?: IncludeGraphEdge[];
  externalDefines?: Iterable<string>;
  resolveIncludeSource: (fileId: string) => string | null;
  reachableSourceFingerprint?: string;
  onCompositeVisit?: (recursiveVisitCount: number) => void;
}): PreprocessState {
  const includeGraph = params.includeGraph || [];
  const { externalDefineNames, activeDefineTable } = createInitialDefineState(params.externalDefines);
  const reachableSourceFingerprint = String(params.reachableSourceFingerprint || "").trim();
  const inFlight = new Set<string>();
  let recursiveVisitCount = 0;

  const evaluateComposite = (fileId: string, source: string, initialTable: DefineTable): PreprocessState => {
    const program = getLocalDirectiveProgram({ fileId, source, includeGraph });
    const envFingerprint = fingerprintActiveDefineTable(initialTable);
    const summaryKey = [
      fileId,
      program.sourceHash,
      reachableSourceFingerprint,
      envFingerprint,
    ].join("\u0000");
    const cached = compositeSummaryCache.get(summaryKey);
    if (cached) {
      return clonePreprocessState(cached);
    }

    const stackKey = `${fileId}\u0000${envFingerprint}`;
    if (inFlight.has(stackKey)) {
      return evaluateDirectiveProgram({
        fileId,
        source,
        includeGraph,
        initialActiveDefineTable: initialTable,
        externalDefineNames,
        expandIncludes: false,
      });
    }

    inFlight.add(stackKey);
    try {
      recursiveVisitCount += 1;
      params.onCompositeVisit?.(recursiveVisitCount);
      const evaluated = evaluateDirectiveProgram({
        fileId,
        source,
        includeGraph,
        initialActiveDefineTable: initialTable,
        externalDefineNames,
        expandIncludes: true,
        evaluateInclude: (targetFileId, currentDefineTable) => {
          const childSource = params.resolveIncludeSource(targetFileId);
          if (!childSource) {
            return null;
          }
          const childState = evaluateComposite(targetFileId, childSource, currentDefineTable);
          return childState.activeDefineTable;
        },
      });
      setBoundedCacheEntry(compositeSummaryCache, summaryKey, clonePreprocessState(evaluated));
      return evaluated;
    } finally {
      inFlight.delete(stackKey);
    }
  };

  return evaluateComposite(params.fileId, params.source, activeDefineTable);
}
