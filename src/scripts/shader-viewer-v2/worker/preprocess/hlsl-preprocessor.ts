import type { PreprocessState } from "../types";
import type { Range } from "../../types";
import { maskCommentsPreserveLayout } from "../semantic/text-mask";

type IncludeEdge = {
  sourceFileId?: string;
  fileId?: string;
  literal?: string;
  target: string;
  kind: "include" | "include_with_pragmas";
  range: Range;
};

type ConditionalFrame = {
  parentActive: boolean;
  branchTaken: boolean;
  currentActive: boolean;
};

function stripLineComment(line: string): string {
  const idx = line.indexOf("//");
  return idx >= 0 ? line.slice(0, idx) : line;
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

function resolveIncludeTarget(
  includeGraph: IncludeEdge[],
  fileId: string,
  line: number,
  literal: string,
): string | null {
  const sourceMatch = includeGraph.filter((edge) => {
    const source = edge.sourceFileId || edge.fileId || "";
    return source === fileId;
  });
  const literalMatch = sourceMatch.find((edge) => String(edge.literal || "").trim() === literal);
  if (literalMatch?.target) return literalMatch.target;
  const lineMatch = sourceMatch.find((edge) => Number(edge.range?.start?.line || 0) === line);
  return lineMatch?.target || null;
}

export function preprocessHlslSource(params: {
  fileId: string;
  source: string;
  includeGraph?: IncludeEdge[];
}): PreprocessState {
  const lines = maskCommentsPreserveLayout(params.source).split("\n");
  const activeLines = new Set<number>();
  const inactiveLines = new Set<number>();
  const includeGraph = params.includeGraph || [];
  const defines = new Set<string>();
  const includeDirectives: PreprocessState["includeDirectives"] = [];

  const stack: ConditionalFrame[] = [];
  let currentActive = true;
  let hasUnbalancedConditionals = false;

  for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
    const raw = lines[lineNo - 1] || "";
    const text = stripLineComment(raw).trim();
    const directive = /^#\s*([A-Za-z_][A-Za-z0-9_]*)(?:\s+(.*))?$/.exec(text);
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
        targetFileId: currentActive ? resolveIncludeTarget(includeGraph, params.fileId, lineNo, literal) : null,
      });
      continue;
    }
    if (lowered === "ifdef") {
      const name = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(body)?.[1] || "";
      const branchActive: boolean = currentActive && defines.has(name);
      stack.push({
        parentActive: currentActive,
        branchTaken: branchActive,
        currentActive: branchActive,
      });
      currentActive = branchActive;
      continue;
    }
    if (lowered === "ifndef") {
      const name = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(body)?.[1] || "";
      const branchActive: boolean = currentActive && !defines.has(name);
      stack.push({
        parentActive: currentActive,
        branchTaken: branchActive,
        currentActive: branchActive,
      });
      currentActive = branchActive;
      continue;
    }
    if (lowered === "if") {
      const value = evaluateIfExpression(body, defines);
      const branchActive: boolean = currentActive && value;
      stack.push({
        parentActive: currentActive,
        branchTaken: branchActive,
        currentActive: branchActive,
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

  return {
    activeLines,
    inactiveLines,
    defines,
    includeDirectives,
    hasUnbalancedConditionals,
  };
}
