import type { ViewerV2Diagnostic, ViewerV2Symbol } from "../../../types";
import type { QueryEngine } from "../../semantic/query-engine";
import {
  parseCallableSignatureInfo,
  parseParamTypesFromSignature,
  splitTopLevelCommaSegments,
} from "../../semantic/signature-utils";
import { typeDistance } from "../../semantic/implicit-cast-heuristics";
import {
  findMatchingParen,
  makeRange,
  maskQuotedStrings,
  pushDiagnostic,
  shouldSkipSemanticLine,
  stripLineComment,
} from "./shared";

type DiagnosticsQueryEngine = QueryEngine;

function isArgCountAccepted(argCount: number, signatureInfo: ReturnType<typeof parseCallableSignatureInfo>): boolean {
  if (signatureInfo.minRequiredArgCount === null) return false;
  if (argCount < signatureInfo.minRequiredArgCount) return false;
  if (!signatureInfo.variadic && signatureInfo.maxAcceptedArgCount !== null && argCount > signatureInfo.maxAcceptedArgCount) {
    return false;
  }
  return true;
}

function formatArgCountExpectation(signatureInfo: ReturnType<typeof parseCallableSignatureInfo>): string | null {
  if (signatureInfo.minRequiredArgCount === null) return null;
  if (signatureInfo.variadic) return `[${signatureInfo.minRequiredArgCount}+]`;
  if (signatureInfo.maxAcceptedArgCount === null) return `[${signatureInfo.minRequiredArgCount}+]`;
  if (signatureInfo.minRequiredArgCount === signatureInfo.maxAcceptedArgCount) {
    return `[${signatureInfo.maxAcceptedArgCount}]`;
  }
  return `[${signatureInfo.minRequiredArgCount}..${signatureInfo.maxAcceptedArgCount}]`;
}

function collectFunctionCandidates(
  engine: DiagnosticsQueryEngine,
  line: number,
  col: number,
  callee: string,
): ViewerV2Symbol[] {
  return engine.resolveIdentifierCandidates({ line, col }, callee)
    .filter((symbol) => symbol.kind === "function" || symbol.kind === "intrinsic");
}

export function resolveCallDiagnostics(
  engine: DiagnosticsQueryEngine,
  lines: string[],
  semanticLines: ReadonlySet<number>,
  keywordSet: ReadonlySet<string>,
  intrinsicSet: ReadonlySet<string>,
  typeSet: ReadonlySet<string>,
  macroSet: ReadonlySet<string>,
  output: ViewerV2Diagnostic[],
  seen: Set<string>,
): void {
  for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
    const raw = lines[lineNo - 1] || "";
    const line = maskQuotedStrings(stripLineComment(raw));
    if (shouldSkipSemanticLine(engine, lineNo, line, semanticLines)) continue;

    const callRegex = /\b([A-Za-z_][A-Za-z0-9_]*)\s*\(/g;
    let callMatch: RegExpExecArray | null = null;
    while ((callMatch = callRegex.exec(line)) !== null) {
      const callee = callMatch[1];
      const calleeStart = callMatch.index;
      const calleeStartCol = calleeStart + 1;
      const calleeEndCol = calleeStartCol + callee.length;
      const prev = line[calleeStart - 1] || "";
      if (prev === "." || prev === ":" || prev === "#") continue;

      const lower = callee.toLowerCase();
      if (keywordSet.has(lower) || intrinsicSet.has(lower) || typeSet.has(lower) || macroSet.has(lower)) continue;

      const openIdx = callMatch.index + callMatch[0].lastIndexOf("(");
      const closeIdx = findMatchingParen(line, openIdx);
      if (closeIdx < 0) {
        pushDiagnostic(output, seen, {
          code: "SEMANTIC_CALL_PAREN_UNCLOSED",
          message: `Call expression '${callee}(' has no closing parenthesis.`,
          severity: "error",
          range: makeRange(lineNo, calleeStartCol, calleeEndCol),
        });
        continue;
      }

      const argText = line.slice(openIdx + 1, closeIdx);
      const argSegments = splitTopLevelCommaSegments(argText).filter((segment) => segment.text.trim().length > 0);
      const argCount = argSegments.length;
      const candidates = collectFunctionCandidates(engine, lineNo, calleeEndCol, callee);
      if (candidates.length === 0) {
        pushDiagnostic(output, seen, {
          code: "SEMANTIC_UNDEFINED_FUNCTION",
          message: `'${callee}' is not defined. Add the declaration or required include.`,
          severity: "error",
          range: makeRange(lineNo, calleeStartCol, calleeEndCol),
        });
        continue;
      }

      const callResolution = engine.resolveCall({ line: lineNo, col: calleeEndCol + 1 });
      const argTypes = callResolution?.call.name === callee ? callResolution.argTypes : null;
      const ranked = engine.rankOverloads(candidates, { line: lineNo, col: calleeEndCol + 1 }, argCount, argTypes);
      const best = ranked[0] || null;
      if (!best) continue;

      const bestSignatureInfo = parseCallableSignatureInfo(best.signature);
      if (!isArgCountAccepted(argCount, bestSignatureInfo)) {
        const expectedRanges = [...new Map(candidates
          .map((symbol) => parseCallableSignatureInfo(symbol.signature))
          .map((signatureInfo) => {
            const formatted = formatArgCountExpectation(signatureInfo);
            if (!formatted || signatureInfo.minRequiredArgCount === null) return null;
            return [`${signatureInfo.minRequiredArgCount}:${signatureInfo.maxAcceptedArgCount ?? "variadic"}`, formatted];
          })
          .filter((entry): entry is [string, string] => entry !== null))]
          .values();
        const expected = Array.from(expectedRanges).join(", ") || "?";
        pushDiagnostic(output, seen, {
          code: "SEMANTIC_ARG_COUNT_MISMATCH",
          message: `'${callee}' expects argument count ${expected} but got ${argCount}.`,
          severity: "error",
          range: makeRange(lineNo, calleeStartCol, calleeEndCol),
        });
        continue;
      }

      if (!argTypes || argTypes.length === 0) continue;
      const paramTypes = parseParamTypesFromSignature(best.signature);
      const compareLength = Math.min(paramTypes.length, argTypes.length);
      for (let i = 0; i < compareLength; i += 1) {
        const expectedType = paramTypes[i];
        const actualType = argTypes[i];
        if (!expectedType || !actualType) continue;
        const dist = typeDistance(expectedType, actualType);
        if (dist < 8) continue;
        const segment = argSegments[i];
        const leading = segment.text.length - segment.text.trimStart().length;
        const trimmedLength = Math.max(1, segment.text.trim().length);
        const startCol = openIdx + 2 + segment.start + leading;
        const endCol = startCol + trimmedLength;
        pushDiagnostic(output, seen, {
          code: "SEMANTIC_ARG_TYPE_MISMATCH",
          message: `Argument ${i + 1} type mismatch: expected '${expectedType}' but got '${actualType}'.`,
          severity: "warning",
          range: makeRange(lineNo, startCol, endCol),
        });
      }
    }
  }
}
