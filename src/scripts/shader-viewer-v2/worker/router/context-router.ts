import type { DocumentIndex } from "../types";
import { getLexicalContextAtPosition } from "../semantic/text-mask";

export type QueryContextKind =
  | "Comment"
  | "IncludeLiteral"
  | "Directive"
  | "TypePos"
  | "ValuePos"
  | "MemberAccess"
  | "Attribute"
  | "SemanticSlot";

export type QueryContext = {
  kind: QueryContextKind;
  lineText: string;
  leftText: string;
  activePrefix: string;
  includeLiteral?: string;
  memberExpression?: string;
};

function inferActivePrefix(left: string): string {
  const match = /([A-Za-z_][A-Za-z0-9_]*)$/.exec(left);
  return match ? match[1] : "";
}

function includeLiteralAtCursor(
  lineText: string,
  col: number,
): { literal: string } | null {
  const match = /^\s*#\s*include(?:_with_pragmas)?\s+(?:"([^"]*)"|<([^>]*)>)/.exec(lineText);
  if (!match) return null;
  const isQuoted = typeof match[1] === "string";
  const literal = String(isQuoted ? match[1] : (match[2] || ""));
  const openChar = isQuoted ? "\"" : "<";
  const closeChar = isQuoted ? "\"" : ">";
  const openIndex = lineText.indexOf(openChar, match.index);
  const closeIndex = lineText.indexOf(closeChar, openIndex + 1);
  if (openIndex < 0 || closeIndex < 0 || closeIndex < openIndex) return null;
  const start = openIndex + 2; // 1-based column inside literal start
  const end = closeIndex + 1; // 1-based column at closing delimiter
  if (col < start || col > end) return null;
  return { literal: literal.trim() };
}

function isLikelyTypePosition(left: string, right: string): boolean {
  const trimmed = left.trimEnd();
  if (!trimmed) return true;
  if (/:\s*[A-Za-z_0-9]*$/.test(trimmed)) return true;
  // Avoid misrouting call-sites/member chains as type completion context.
  if (/^\s*[\(\.\[]/.test(right.trimStart())) return false;
  if (/\b(?:const|static|uniform|in|out|inout|precise|volatile)\s+[A-Za-z_0-9]*$/i.test(trimmed)) return true;
  if (/[,(]\s*(?:const|in|out|inout|uniform|precise|volatile)?\s*[A-Za-z_0-9]*$/i.test(trimmed)) return true;
  return false;
}

export function routeQueryContext(
  doc: DocumentIndex,
  position: { line: number; col: number },
): QueryContext {
  const lineText = doc.lines[position.line - 1] || "";
  const safeCol = Math.max(1, Math.min(position.col, lineText.length + 1));
  const leftText = lineText.slice(0, safeCol - 1);
  const activePrefix = inferActivePrefix(leftText);
  const lexical = getLexicalContextAtPosition(doc.source, position.line, safeCol);

  if (lexical.inLineComment || lexical.inBlockComment) {
    return { kind: "Comment", lineText, leftText, activePrefix };
  }

  const include = includeLiteralAtCursor(lineText, safeCol);
  if (include) {
    return {
      kind: "IncludeLiteral",
      lineText,
      leftText,
      activePrefix,
      includeLiteral: include.literal,
    };
  }

  if (/^\s*#/.test(leftText)) {
    return { kind: "Directive", lineText, leftText, activePrefix };
  }

  if (/\[[^[\]]*$/.test(leftText)) {
    return { kind: "Attribute", lineText, leftText, activePrefix };
  }

  if (/:\s*[A-Za-z0-9_]*$/.test(leftText)) {
    return { kind: "SemanticSlot", lineText, leftText, activePrefix };
  }

  const memberMatch = /([A-Za-z_][A-Za-z0-9_.\[\]()]*)\.\s*[A-Za-z0-9_]*$/.exec(leftText);
  if (memberMatch) {
    return {
      kind: "MemberAccess",
      lineText,
      leftText,
      activePrefix,
      memberExpression: memberMatch[1],
    };
  }

  return {
    kind: isLikelyTypePosition(leftText, lineText.slice(safeCol - 1)) ? "TypePos" : "ValuePos",
    lineText,
    leftText,
    activePrefix,
  };
}
