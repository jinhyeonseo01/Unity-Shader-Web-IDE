import { splitTopLevelCommaSegments } from "./semantic/signature-utils";
import { stripLineComment } from "./hlsl-parser-shared";

export type ParsedFunction = {
  name: string;
  returnType: string;
  params: string;
  signature: string;
  nameLine: number;
  nameCol: number;
  signatureEndLine: number;
};

export type ParsedFunctionParam = {
  name: string;
  typeName: string;
  line: number;
  col: number;
};

function isIdentifierBoundary(text: string, start: number, length: number): boolean {
  const left = text[start - 1] || "";
  const right = text[start + length] || "";
  const isWord = (ch: string) => /[A-Za-z0-9_]/.test(ch);
  return !isWord(left) && !isWord(right);
}

function findIdentifierInSignature(
  lines: string[],
  startLine: number,
  endLine: number,
  identifier: string,
  cursorLine: number,
  cursorCol: number,
): { line: number; col: number } | null {
  for (let lineNo = Math.max(startLine, cursorLine); lineNo <= endLine; lineNo += 1) {
    const text = stripLineComment(lines[lineNo - 1] || "");
    let searchStart = lineNo === cursorLine ? Math.max(0, cursorCol - 1) : 0;
    while (searchStart < text.length) {
      const found = text.indexOf(identifier, searchStart);
      if (found < 0) break;
      if (isIdentifierBoundary(text, found, identifier.length)) {
        return { line: lineNo, col: found + 1 };
      }
      searchStart = found + identifier.length;
    }
  }
  return null;
}

export function parseFunctionParams(lines: string[], fn: ParsedFunction): ParsedFunctionParam[] {
  const out: ParsedFunctionParam[] = [];
  let cursorLine = fn.nameLine;
  let cursorCol = fn.nameCol + fn.name.length;
  for (const segment of splitTopLevelCommaSegments(fn.params)) {
    let raw = segment.text.trim();
    if (!raw || raw === "void") continue;

    raw = raw
      .replace(/^\s*(?:\[[^\]]+\]\s*)+/g, "")
      .replace(/\s*=\s*.+$/, "")
      .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/, "")
      .trim();
    if (!raw || raw === "void") continue;

    const nameMatch = /([A-Za-z_][A-Za-z0-9_]*)\s*(?:\[[^\]]*\]\s*)?$/.exec(raw);
    if (!nameMatch) continue;
    const paramName = nameMatch[1];
    const typeName = raw.slice(0, nameMatch.index).trim();
    if (!typeName) continue;
    const found = findIdentifierInSignature(
      lines,
      fn.nameLine,
      fn.signatureEndLine,
      paramName,
      cursorLine,
      cursorCol,
    );
    if (found) {
      cursorLine = found.line;
      cursorCol = found.col + paramName.length;
    }

    out.push({
      name: paramName,
      typeName,
      line: found?.line || fn.nameLine,
      col: Math.max(1, found?.col || fn.nameCol),
    });
  }
  return out;
}

export function parseFunction(lines: string[], startLine: number, endLine: number): ParsedFunction | null {
  const raw = lines[startLine - 1] || "";
  const cleaned = stripLineComment(raw);
  const firstParen = cleaned.indexOf("(");
  if (firstParen < 0) return null;
  const left = cleaned.slice(0, firstParen).trim();
  if (!left || /[=.]/.test(left)) return null;
  const tokens = left.split(/\s+/).filter(Boolean);
  if (tokens.length < 2) return null;
  const name = tokens[tokens.length - 1];
  if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) return null;
  if (/^(if|for|while|switch|case|return|catch|foreach)$/.test(name)) return null;

  const signatureLines: string[] = [];
  let depth = 0;
  let signatureEndLine = startLine;
  for (let lineNo = startLine; lineNo <= endLine; lineNo += 1) {
    const line = stripLineComment(lines[lineNo - 1] || "");
    signatureLines.push(line);
    depth += (line.match(/\(/g) || []).length;
    depth -= (line.match(/\)/g) || []).length;
    signatureEndLine = lineNo;
    if (depth <= 0) break;
  }
  if (depth > 0) return null;

  const tail = stripLineComment(lines[signatureEndLine - 1] || "");
  const closeIdx = tail.lastIndexOf(")");
  const afterClose = closeIdx >= 0 ? tail.slice(closeIdx + 1) : "";
  if (afterClose.includes(";") && !afterClose.includes("{")) return null;

  let hasBrace = afterClose.includes("{");
  if (!hasBrace) {
    for (let lineNo = signatureEndLine + 1; lineNo <= endLine; lineNo += 1) {
      const next = stripLineComment(lines[lineNo - 1] || "").trim();
      if (!next) continue;
      if (next.startsWith("{")) hasBrace = true;
      break;
    }
  }
  if (!hasBrace) return null;

  const signature = signatureLines.join(" ").replace(/\s+/g, " ").trim();
  const first = signature.indexOf("(");
  const last = signature.lastIndexOf(")");
  const params = first >= 0 && last > first ? signature.slice(first + 1, last).trim() : "";
  const nameCol = cleaned.indexOf(name) + 1;
  const returnType = tokens.slice(0, -1).join(" ").trim();
  return {
    name,
    returnType,
    params,
    signature,
    nameLine: startLine,
    nameCol,
    signatureEndLine,
  };
}
