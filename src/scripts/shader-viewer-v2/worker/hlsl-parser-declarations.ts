import { splitTopLevelCommaSegments } from "./semantic/signature-utils";
import { escapeRegExp, stripLineComment } from "./hlsl-parser-shared";

export type VariableDeclarationMatch = {
  typeName: string;
  names: Array<{ name: string; line: number; col: number }>;
  endLine: number;
};

export type ParsedStructLikeField = {
  typeName: string;
  name: string;
  sourceFragment: string;
};

function collectStatement(lines: string[], startLine: number, endLine: number): { statement: string; endLine: number } | null {
  let statement = "";
  let paren = 0;
  let bracket = 0;
  let brace = 0;
  for (let lineNo = startLine; lineNo <= endLine; lineNo += 1) {
    const text = stripLineComment(lines[lineNo - 1] || "");
    for (let idx = 0; idx < text.length; idx += 1) {
      const ch = text[idx];
      if (ch === "(") paren += 1;
      else if (ch === ")") paren = Math.max(0, paren - 1);
      else if (ch === "[") bracket += 1;
      else if (ch === "]") bracket = Math.max(0, bracket - 1);
      else if (ch === "{") brace += 1;
      else if (ch === "}") brace = Math.max(0, brace - 1);
      statement += ch;
      if (ch === ";" && paren === 0 && bracket === 0 && brace === 0) {
        return { statement, endLine: lineNo };
      }
    }
    statement += "\n";
  }
  return null;
}

export function findNamePosition(
  lines: string[],
  startLine: number,
  endLine: number,
  name: string,
): { line: number; col: number } {
  const regex = new RegExp(`\\b${escapeRegExp(name)}\\b`);
  for (let lineNo = startLine; lineNo <= endLine; lineNo += 1) {
    const text = stripLineComment(lines[lineNo - 1] || "");
    const match = regex.exec(text);
    if (!match) continue;
    return { line: lineNo, col: match.index + 1 };
  }
  return { line: startLine, col: 1 };
}

export function parseVariableDeclarationAtLine(
  lines: string[],
  startLine: number,
  endLine: number,
): VariableDeclarationMatch | null {
  const headLine = stripLineComment(lines[startLine - 1] || "");
  const headTrimmed = headLine.trim();
  if (!headTrimmed) return null;
  if (/^#/.test(headTrimmed)) return null;
  if (/^\[/.test(headTrimmed)) return null;
  if (/^(if|for|while|switch|case|else|return|break|continue|discard|do)\b/i.test(headTrimmed)) return null;
  if (/^(struct|cbuffer|typedef|namespace)\b/i.test(headTrimmed)) return null;

  const statementResult = collectStatement(lines, startLine, endLine);
  if (!statementResult) return null;
  const statement = statementResult.statement.trim();
  if (!statement.endsWith(";")) return null;

  const noSemicolon = statement.slice(0, -1).trim();
  if (!noSemicolon) return null;
  const declaratorSegments = splitTopLevelCommaSegments(noSemicolon)
    .map((segment) => segment.text.trim())
    .filter(Boolean);
  if (declaratorSegments.length === 0) return null;

  const firstSegment = declaratorSegments[0]
    .replace(/\s*=\s*.+$/, "")
    .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/i, "")
    .trim();
  if (!firstSegment || /[()]/.test(firstSegment)) return null;

  const declMatch = /^\s*(.+?)\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?:\[[^\]]*\])?\s*$/.exec(firstSegment);
  if (!declMatch) return null;
  const typeName = declMatch[1].trim();
  if (!typeName) return null;
  if (/^(if|for|while|switch|case|else|return|break|continue|discard|do)$/i.test(typeName)) return null;

  const names = declaratorSegments
    .map((segment, index) => {
      if (index === 0) return declMatch[2] || "";
      const declarator = segment
        .replace(/\s*=\s*.+$/, "")
        .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/i, "")
        .trim();
      return /^([A-Za-z_][A-Za-z0-9_]*)/.exec(declarator)?.[1] || "";
    })
    .filter(Boolean)
    .map((name) => {
      const pos = findNamePosition(lines, startLine, statementResult.endLine, name);
      return { name, line: pos.line, col: pos.col };
    });
  if (names.length === 0) return null;

  return {
    typeName,
    names,
    endLine: statementResult.endLine,
  };
}

export function parseDefineDirectiveAtLine(
  lines: string[],
  startLine: number,
  endLine: number,
): { name: string; hasParameters: boolean; body: string; endLine: number } | null {
  const first = stripLineComment(lines[startLine - 1] || "");
  const match = /^\s*#\s*define\s+([A-Za-z_][A-Za-z0-9_]*)(\s*\([^)]*\))?\s*(.*)$/.exec(first);
  if (!match) return null;

  const name = match[1];
  const hasParameters = Boolean(match[2]);
  const bodyParts: string[] = [];
  let lineNo = startLine;
  let bodyPart = String(match[3] || "");
  while (true) {
    const hasContinuation = /\\\s*$/.test(bodyPart);
    bodyParts.push(bodyPart.replace(/\\\s*$/, "").trimEnd());
    if (!hasContinuation || lineNo >= endLine) break;
    lineNo += 1;
    bodyPart = stripLineComment(lines[lineNo - 1] || "");
  }

  return {
    name,
    hasParameters,
    body: bodyParts.join("\n").trim(),
    endLine: lineNo,
  };
}

export function parseStructHeaderAtLine(line: string): { isTypedef: boolean; tagName: string | null } | null {
  const match = /^\s*(?:\[[^\]]+\]\s*)*(typedef\s+)?struct\b(?:\s+([A-Za-z_][A-Za-z0-9_]*))?/.exec(String(line || ""));
  if (!match) return null;
  return {
    isTypedef: Boolean(match[1]),
    tagName: match[2] ? String(match[2]).trim() : null,
  };
}

export function parseTypedefStructAliasFromRange(
  lines: string[],
  startLine: number,
  endLine: number,
): string | null {
  const block = lines
    .slice(Math.max(0, startLine - 1), Math.max(startLine - 1, endLine))
    .map((text) => stripLineComment(text || ""))
    .join("\n");
  const match = /}\s*([A-Za-z_][A-Za-z0-9_]*)\s*;/.exec(block);
  return match?.[1] ? String(match[1]).trim() : null;
}

function parseStructLikeFieldStatement(statement: string): ParsedStructLikeField[] {
  const trimmed = statement.trim();
  if (!trimmed) return [];
  if (/^#/.test(trimmed)) return [];
  if (/^(if|for|while|switch|case|else|return|break|continue|discard|do)\b/i.test(trimmed)) return [];
  if (/^(struct|cbuffer|typedef|namespace)\b/i.test(trimmed)) return [];

  const noSemicolon = trimmed.endsWith(";") ? trimmed.slice(0, -1).trim() : trimmed;
  if (!noSemicolon) return [];

  const declarators = splitTopLevelCommaSegments(noSemicolon)
    .map((segment) => segment.text.trim())
    .filter(Boolean);
  if (declarators.length === 0) return [];

  const firstSegment = declarators[0]
    .replace(/\s*=\s*.+$/, "")
    .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/i, "")
    .trim();
  if (/[()]/.test(firstSegment)) return [];
  const declMatch = /^\s*(.+?)\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?:\[[^\]]*\])?\s*$/.exec(firstSegment);
  if (!declMatch) return [];

  const typeName = String(declMatch[1] || "").trim();
  if (!typeName) return [];

  const parsed: ParsedStructLikeField[] = [];
  for (let index = 0; index < declarators.length; index += 1) {
    const declaratorRaw = declarators[index];
    const name = index === 0
      ? String(declMatch[2] || "").trim()
      : (
        /^([A-Za-z_][A-Za-z0-9_]*)/.exec(
          declaratorRaw
            .replace(/\s*=\s*.+$/, "")
            .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/i, "")
            .trim(),
        )?.[1] || ""
      );
    if (!name) continue;
    parsed.push({
      typeName,
      name,
      sourceFragment: trimmed,
    });
  }

  return parsed;
}

function collectStructLikeFieldsFromText(input: string): ParsedStructLikeField[] {
  const out: ParsedStructLikeField[] = [];
  for (const segment of String(input || "").split(";")) {
    const trimmed = segment.trim();
    if (!trimmed) continue;
    const parsed = parseStructLikeFieldStatement(`${trimmed};`);
    if (parsed.length === 0) continue;
    out.push(...parsed);
  }
  return out;
}

export function collectStructLikeFieldsFromLine(
  lineText: string,
  macroDefinitions: Map<string, string>,
  depth = 0,
  seenMacros: Set<string> = new Set<string>(),
): ParsedStructLikeField[] {
  const direct = collectStructLikeFieldsFromText(lineText);
  if (direct.length > 0) return direct;
  if (depth >= 4) return [];

  const macroCall = /^\s*([A-Za-z_][A-Za-z0-9_]*)(?:\s*\([^;]*\))?\s*;?\s*$/.exec(String(lineText || ""));
  if (!macroCall) return [];
  const macroName = macroCall[1];
  if (!macroDefinitions.has(macroName) || seenMacros.has(macroName)) return [];

  seenMacros.add(macroName);
  const macroBody = String(macroDefinitions.get(macroName) || "");
  const expanded: ParsedStructLikeField[] = [];
  const fromWhole = collectStructLikeFieldsFromText(macroBody);
  if (fromWhole.length > 0) {
    expanded.push(...fromWhole);
  } else {
    for (const bodyLine of macroBody.split("\n")) {
      expanded.push(...collectStructLikeFieldsFromLine(bodyLine, macroDefinitions, depth + 1, seenMacros));
    }
  }
  seenMacros.delete(macroName);
  return expanded;
}
