import type {
  ViewerV2Diagnostic,
  ViewerV2LocalScope,
  ViewerV2OutlineItem,
  ViewerV2Reference,
  ViewerV2Symbol,
} from "../types";
import type { ParsedToken } from "./types";
import { maskCommentsPreserveLayout } from "./semantic/text-mask";
import { splitTopLevelCommaSegments } from "./semantic/signature-utils";

function makeRange(startLine: number, startCol: number, endLine: number, endCol: number) {
  return {
    start: { line: startLine, col: startCol },
    end: { line: endLine, col: endCol },
  };
}

function stripLineComment(line: string): string {
  const idx = line.indexOf("//");
  return idx >= 0 ? line.slice(0, idx) : line;
}

function symbolId(kind: string, name: string, fileId: string, line: number, col: number): string {
  return `symv2:${kind}:${name}:${fileId}:${line}:${col}`;
}

function normalizeSymbolTypeName(typeName: string | null | undefined): string {
  const normalized = String(typeName || "")
    .replace(/\b(in|out|inout|uniform|const|static|precise|volatile|row_major|column_major)\b/g, "")
    .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?/g, "")
    .replace(/\s*\[[^\]]*\]/g, "")
    .replace(/[?]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!normalized) return "unknown";
  const tokens = normalized.split(" ").filter(Boolean);
  return tokens[tokens.length - 1] || "unknown";
}

function toTypeRefId(typeName: string | null | undefined): string {
  return `type:${normalizeSymbolTypeName(typeName)}`;
}

function countBraces(line: string): { open: number; close: number } {
  let open = 0;
  let close = 0;
  for (const ch of line) {
    if (ch === "{") open += 1;
    if (ch === "}") close += 1;
  }
  return { open, close };
}

function hashString(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return `h${(hash >>> 0).toString(16)}`;
}

type ParsedFunction = {
  name: string;
  returnType: string;
  params: string;
  signature: string;
  nameLine: number;
  nameCol: number;
  signatureEndLine: number;
};

type ParsedFunctionParam = {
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

function parseFunctionParams(lines: string[], fn: ParsedFunction): ParsedFunctionParam[] {
  const out: ParsedFunctionParam[] = [];
  let cursorLine = fn.nameLine;
  let cursorCol = fn.nameCol + fn.name.length;
  for (const segment of splitTopLevelCommaSegments(fn.params)) {
    let raw = segment.text.trim();
    if (!raw || raw === "void") continue;

    // Strip parameter suffixes so semantic targets/default literals do not
    // hijack the parameter name token (e.g. `input : SV_Target`).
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

function parseFunction(lines: string[], startLine: number, endLine: number): ParsedFunction | null {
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

function extractIdentifiers(line: string): Array<{ name: string; startCol: number; endCol: number }> {
  const cleaned = stripLineComment(line);
  const out: Array<{ name: string; startCol: number; endCol: number }> = [];
  const regex = /\b[A-Za-z_][A-Za-z0-9_]*\b/g;
  let match: RegExpExecArray | null = null;
  while ((match = regex.exec(cleaned)) !== null) {
    out.push({
      name: match[0],
      startCol: match.index + 1,
      endCol: match.index + match[0].length + 1,
    });
  }
  return out;
}

const IDENTIFIER_SKIP_SET = new Set<string>([
  "if",
  "else",
  "for",
  "while",
  "switch",
  "case",
  "return",
  "break",
  "continue",
  "discard",
  "do",
  "sizeof",
  "true",
  "false",
  "defined",
]);

function findInnermostScope(localScopes: ViewerV2LocalScope[], line: number): ViewerV2LocalScope | null {
  let best: ViewerV2LocalScope | null = null;
  for (const scope of localScopes) {
    if (line < scope.startLine || line > scope.endLine) continue;
    if (!best) {
      best = scope;
      continue;
    }
    const bestSpan = Math.max(1, best.endLine - best.startLine);
    const span = Math.max(1, scope.endLine - scope.startLine);
    if (span < bestSpan) best = scope;
  }
  return best;
}

function collectScopeChain(localScopes: ViewerV2LocalScope[], scopeId: string | null): string[] {
  if (!scopeId) return [];
  const byId = new Map(localScopes.map((scope) => [scope.scopeId, scope]));
  const out: string[] = [];
  let cursor: string | null = scopeId;
  while (cursor) {
    out.push(cursor);
    cursor = byId.get(cursor)?.parentScopeId || null;
  }
  return out;
}

function resolveUsageSymbol(params: {
  symbols: ViewerV2Symbol[];
  name: string;
  line: number;
  scopeChain: string[];
}): ViewerV2Symbol | null {
  const candidates = params.symbols.filter((symbol) => (
    symbol.name === params.name
    && symbol.range.start.line <= params.line
  ));
  if (candidates.length === 0) return null;

  const scopeIndex = new Map(params.scopeChain.map((scopeId, index) => [scopeId, index]));
  candidates.sort((a, b) => {
    const aDist = scopeIndex.has(String(a.scopeId || "")) ? scopeIndex.get(String(a.scopeId || ""))! : Number.MAX_SAFE_INTEGER;
    const bDist = scopeIndex.has(String(b.scopeId || "")) ? scopeIndex.get(String(b.scopeId || ""))! : Number.MAX_SAFE_INTEGER;
    if (aDist !== bDist) return aDist - bDist;
    const aLineDelta = Math.abs(params.line - a.range.start.line);
    const bLineDelta = Math.abs(params.line - b.range.start.line);
    if (aLineDelta !== bLineDelta) return aLineDelta - bLineDelta;
    return a.symbolId.localeCompare(b.symbolId);
  });
  return candidates[0] || null;
}

function inferAccessMode(lineText: string, startCol: number, endCol: number): "read" | "write" | "call" {
  const left = lineText.slice(0, Math.max(0, startCol - 1));
  const right = lineText.slice(Math.max(0, endCol - 1));
  if (/^\s*\(/.test(right)) return "call";
  if (/^\s*(\+\+|--)/.test(right)) return "write";
  if (/(?:\+\+|--)\s*$/.test(left)) return "write";
  const assignment = /^\s*([+\-*/%&|^]?=)/.exec(right);
  if (assignment && !/^(==|!=|<=|>=)$/.test(assignment[1])) {
    return "write";
  }
  return "read";
}

type VariableDeclarationMatch = {
  typeName: string;
  names: Array<{ name: string; line: number; col: number }>;
  endLine: number;
};

type ParsedStructLikeField = {
  typeName: string;
  name: string;
  sourceFragment: string;
};

function escapeRegExp(input: string): string {
  return input.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");
}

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

function findNamePosition(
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

function parseVariableDeclarationAtLine(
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

function parseDefineDirectiveAtLine(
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

function parseStructHeaderAtLine(line: string): { isTypedef: boolean; tagName: string | null } | null {
  const match = /^\s*(?:\[[^\]]+\]\s*)*(typedef\s+)?struct\b(?:\s+([A-Za-z_][A-Za-z0-9_]*))?/.exec(String(line || ""));
  if (!match) return null;
  return {
    isTypedef: Boolean(match[1]),
    tagName: match[2] ? String(match[2]).trim() : null,
  };
}

function parseTypedefStructAliasFromRange(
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
  if (/\(/.test(trimmed)) return [];

  const fieldMatch = /^\s*(?:\[[^\]]+\]\s*)*([A-Za-z_][A-Za-z0-9_<>\[\]]*(?:\s+[A-Za-z_][A-Za-z0-9_<>\[\]]*)*)\s+(.+?)\s*;\s*$/
    .exec(trimmed);
  if (!fieldMatch) return [];

  const typeName = fieldMatch[1].trim();
  const declarators = splitTopLevelCommaSegments(fieldMatch[2])
    .map((segment) => segment.text.trim())
    .filter(Boolean);
  if (!typeName || declarators.length === 0) return [];

  const parsed: ParsedStructLikeField[] = [];
  for (const declaratorRaw of declarators) {
    const declarator = declaratorRaw
      .replace(/\s*=\s*.+$/, "")
      .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/i, "")
      .trim();
    const name = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(declarator)?.[1] || "";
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

function collectStructLikeFieldsFromLine(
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

export type ParseHlslResult = {
  symbols: ViewerV2Symbol[];
  references: ViewerV2Reference[];
  diagnostics: ViewerV2Diagnostic[];
  outline: ViewerV2OutlineItem[];
  tokens: ParsedToken[];
  localScopes: ViewerV2LocalScope[];
};

type ParseOptions = {
  fileId: string;
  source: string;
  lineOffset?: number;
  lineLimit?: { start: number; end: number } | null;
};

export function parseHlslWithFallback(options: ParseOptions): ParseHlslResult {
  const fileId = options.fileId;
  const source = options.source.replace(/\r\n/g, "\n");
  const maskedSource = maskCommentsPreserveLayout(source);
  const lines = maskedSource.split("\n");
  const symbols: ViewerV2Symbol[] = [];
  const references: ViewerV2Reference[] = [];
  const diagnostics: ViewerV2Diagnostic[] = [];
  const outline: ViewerV2OutlineItem[] = [];
  const tokens: ParsedToken[] = [];
  const localScopes: ViewerV2LocalScope[] = [];
  const lineStart = options.lineLimit?.start || 1;
  const lineEnd = options.lineLimit?.end || lines.length;
  const lineOffset = options.lineOffset || 0;
  const rootScopeId = `scope:file:${fileId}:${lineStart}-${lineEnd}`;
  localScopes.push({
    scopeId: rootScopeId,
    fileId,
    startLine: lineStart + lineOffset,
    endLine: lineEnd + lineOffset,
    kind: "file",
    parentScopeId: null,
  });

  let i = lineStart;
  let braceBalance = 0;
  let activeFunctionBodyEnd = 0;
  const macroDefinitions = new Map<string, string>();
  while (i <= lineEnd) {
    const lineRaw = lines[i - 1] || "";
    const line = stripLineComment(lineRaw);
    const effectiveLine = i + lineOffset;

    const includeMatch = /^\s*#\s*include(?:_with_pragmas)?\s+(?:"([^"]+)"|<([^>]+)>)/.exec(line);
    if (includeMatch) {
      const literal = (includeMatch[1] || includeMatch[2] || "").trim();
      if (literal) {
      const col = line.indexOf(literal) + 1;
      const sym: ViewerV2Symbol = {
        symbolId: symbolId("include", literal, fileId, effectiveLine, col),
        fileId,
        kind: "include",
        name: literal,
        range: makeRange(effectiveLine, col, effectiveLine, col + literal.length),
        detail: "include",
        scopeId: rootScopeId,
        sourceKind: "user",
      };
      symbols.push(sym);
      references.push({
        refId: `refv2:include:${sym.symbolId}`,
        symbolId: sym.symbolId,
        fileId,
        name: literal,
        range: sym.range,
        refKind: "include",
        accessMode: "include",
        contextScopeId: rootScopeId,
      });
      outline.push({ symbolId: sym.symbolId, kind: sym.kind, name: sym.name, range: sym.range });
      }
    }

    const pragmaMatch = /^\s*#\s*pragma\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(line);
    if (pragmaMatch) {
      const pragma = pragmaMatch[1];
      const col = line.indexOf(pragma) + 1;
      const sym: ViewerV2Symbol = {
        symbolId: symbolId("pragma", pragma, fileId, effectiveLine, col),
        fileId,
        kind: "pragma",
        name: pragma,
        range: makeRange(effectiveLine, col, effectiveLine, col + pragma.length),
        detail: "#pragma",
        scopeId: rootScopeId,
        sourceKind: "user",
      };
      symbols.push(sym);
      outline.push({ symbolId: sym.symbolId, kind: sym.kind, name: sym.name, range: sym.range });
    }

    const define = parseDefineDirectiveAtLine(lines, i, lineEnd);
    if (define) {
      const macro = define.name;
      const col = line.indexOf(macro) + 1;
      const sym: ViewerV2Symbol = {
        symbolId: symbolId("macro", macro, fileId, effectiveLine, col),
        fileId,
        kind: "macro",
        name: macro,
        range: makeRange(effectiveLine, col, effectiveLine, col + macro.length),
        signature: line.trim(),
        detail: "#define macro",
        scopeId: rootScopeId,
        sourceKind: "user",
      };
      symbols.push(sym);
      outline.push({ symbolId: sym.symbolId, kind: sym.kind, name: sym.name, range: sym.range });
      if (!define.hasParameters) {
        macroDefinitions.set(define.name, define.body);
      }
      i = define.endLine + 1;
      continue;
    }

    const structHeader = parseStructHeaderAtLine(line);
    if (structHeader) {
      let name = String(structHeader.tagName || "").trim();
      const nameCol = line.indexOf(name) + 1;
      let blockEnd = i;
      let depth = 0;
      for (let lineNo = i; lineNo <= lineEnd; lineNo += 1) {
        const segment = stripLineComment(lines[lineNo - 1] || "");
        depth += (segment.match(/\{/g) || []).length;
        depth -= (segment.match(/\}/g) || []).length;
        if (depth <= 0 && lineNo > i) {
          blockEnd = lineNo;
          break;
        }
      }

      if (structHeader.isTypedef) {
        const aliasName = parseTypedefStructAliasFromRange(lines, i, blockEnd);
        if (aliasName) {
          name = aliasName;
        }
      }
      if (!name) {
        name = `anonymous_struct_${effectiveLine}`;
      }
      const namePos = findNamePosition(lines, i, blockEnd, name);
      const symbolLine = namePos.line + lineOffset;
      const computedNameCol = Math.max(1, namePos.col || nameCol || 1);

      const structId = symbolId("struct", name, fileId, symbolLine, computedNameCol);
      const structScopeId = `scope:struct:${fileId}:${effectiveLine}`;
      const structSymbol: ViewerV2Symbol = {
        symbolId: structId,
        fileId,
        kind: "struct",
        name,
        range: makeRange(
          symbolLine,
          computedNameCol,
          blockEnd + lineOffset,
          (lines[blockEnd - 1] || "").length + 1,
        ),
        detail: "Struct",
        typeRefId: toTypeRefId(name),
        scopeId: structScopeId,
        sourceKind: "user",
      };
      symbols.push(structSymbol);
      outline.push({ symbolId: structId, kind: "struct", name, range: structSymbol.range });
      localScopes.push({
        scopeId: structScopeId,
        fileId,
        parentScopeId: rootScopeId,
        startLine: effectiveLine,
        endLine: blockEnd + lineOffset,
        kind: "struct",
      });

      for (let fieldLine = i + 1; fieldLine <= blockEnd; fieldLine += 1) {
        const fieldText = stripLineComment(lines[fieldLine - 1] || "");
        const parsedFields = collectStructLikeFieldsFromLine(fieldText, macroDefinitions);
        if (parsedFields.length === 0) continue;
        const fallbackCol = Math.max(1, (/[A-Za-z_][A-Za-z0-9_]*/.exec(fieldText)?.index ?? 0) + 1);
        for (const parsedField of parsedFields) {
          const foundCol = fieldText.indexOf(parsedField.name);
          const col = foundCol >= 0 ? foundCol + 1 : fallbackCol;
          const sym: ViewerV2Symbol = {
            symbolId: symbolId("field", parsedField.name, fileId, fieldLine + lineOffset, col),
            fileId,
            kind: "field",
            name: parsedField.name,
            range: makeRange(fieldLine + lineOffset, col, fieldLine + lineOffset, col + parsedField.name.length),
            detail: parsedField.typeName,
            typeRefId: toTypeRefId(parsedField.typeName),
            scopeId: structScopeId,
            containerSymbolId: structId,
            sourceKind: "user",
          };
          symbols.push(sym);
        }
      }
      i = blockEnd + 1;
      continue;
    }

    const cbufferMatch = /^\s*cbuffer\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(line);
    if (cbufferMatch) {
      const name = cbufferMatch[1];
      const nameCol = line.indexOf(name) + 1;
      let blockEnd = i;
      let depth = 0;
      for (let lineNo = i; lineNo <= lineEnd; lineNo += 1) {
        const segment = stripLineComment(lines[lineNo - 1] || "");
        depth += (segment.match(/\{/g) || []).length;
        depth -= (segment.match(/\}/g) || []).length;
        if (depth <= 0 && lineNo > i) {
          blockEnd = lineNo;
          break;
        }
      }
      const scopeId = `scope:cbuffer:${fileId}:${effectiveLine}`;
      const sym: ViewerV2Symbol = {
        symbolId: symbolId("cbuffer", name, fileId, effectiveLine, nameCol),
        fileId,
        kind: "cbuffer",
        name,
        range: makeRange(
          effectiveLine,
          nameCol,
          blockEnd + lineOffset,
          (lines[blockEnd - 1] || "").length + 1,
        ),
        detail: "Constant buffer",
        typeRefId: toTypeRefId(name),
        scopeId,
        sourceKind: "user",
      };
      symbols.push(sym);
      outline.push({ symbolId: sym.symbolId, kind: sym.kind, name, range: sym.range });
      localScopes.push({
        scopeId,
        fileId,
        parentScopeId: rootScopeId,
        startLine: effectiveLine,
        endLine: blockEnd + lineOffset,
        kind: "cbuffer",
      });
      for (let fieldLine = i + 1; fieldLine <= blockEnd; fieldLine += 1) {
        const fieldText = stripLineComment(lines[fieldLine - 1] || "");
        const parsedFields = collectStructLikeFieldsFromLine(fieldText, macroDefinitions);
        if (parsedFields.length === 0) continue;
        const fallbackCol = Math.max(1, (/[A-Za-z_][A-Za-z0-9_]*/.exec(fieldText)?.index ?? 0) + 1);
        for (const parsedField of parsedFields) {
          const foundCol = fieldText.indexOf(parsedField.name);
          const col = foundCol >= 0 ? foundCol + 1 : fallbackCol;
          symbols.push({
            symbolId: symbolId("field", parsedField.name, fileId, fieldLine + lineOffset, col),
            fileId,
            kind: "field",
            name: parsedField.name,
            range: makeRange(fieldLine + lineOffset, col, fieldLine + lineOffset, col + parsedField.name.length),
            detail: parsedField.typeName,
            typeRefId: toTypeRefId(parsedField.typeName),
            scopeId,
            containerSymbolId: sym.symbolId,
            sourceKind: "user",
          });
        }
      }
      i = blockEnd + 1;
      continue;
    }

    const fn = parseFunction(lines, i, lineEnd);
    if (fn) {
      const fnLine = fn.nameLine + lineOffset;
      const fnId = symbolId("function", fn.name, fileId, fnLine, fn.nameCol);
      const fnScopeId = `scope:function:${fileId}:${fnLine}:${fn.name}`;
      const fnSymbol: ViewerV2Symbol = {
        symbolId: fnId,
        fileId,
        kind: "function",
        name: fn.name,
        range: makeRange(fnLine, fn.nameCol, fnLine, fn.nameCol + fn.name.length),
        signature: fn.signature,
        detail: fn.returnType || "Function",
        typeRefId: toTypeRefId(fn.returnType || "unknown"),
        scopeId: fnScopeId,
        overloadGroupId: `ovl:${fileId}:${fn.name}`,
        signatureHash: hashString(fn.signature),
        sourceKind: "user",
      };
      symbols.push(fnSymbol);
      outline.push({ symbolId: fnId, kind: "function", name: fn.name, range: fnSymbol.range });

      localScopes.push({
        scopeId: fnScopeId,
        fileId,
        parentScopeId: rootScopeId,
        startLine: fnLine,
        // Temporary end line; finalized after function body brace scan below.
        endLine: fn.signatureEndLine + lineOffset,
        kind: "function",
      });

      for (const param of parseFunctionParams(lines, fn)) {
        const paramLine = param.line + lineOffset;
        const paramCol = param.col;
        symbols.push({
          symbolId: symbolId("parameter", param.name, fileId, paramLine, paramCol),
          fileId,
          kind: "parameter",
          name: param.name,
          range: makeRange(paramLine, paramCol, paramLine, paramCol + param.name.length),
          detail: param.typeName,
          typeRefId: toTypeRefId(param.typeName),
          scopeId: fnScopeId,
          containerSymbolId: fnId,
          sourceKind: "user",
        });
      }

      let blockDepth = 0;
      let blockStarted = false;
      let fnEndLine = fn.signatureEndLine;
      for (let lineNo = fn.signatureEndLine; lineNo <= lineEnd; lineNo += 1) {
        const segment = stripLineComment(lines[lineNo - 1] || "");
        const braces = countBraces(segment);
        if (braces.open > 0) {
          blockStarted = true;
        }
        blockDepth += braces.open;
        blockDepth -= braces.close;

        if (blockStarted && blockDepth <= 0) {
          fnEndLine = lineNo;
          break;
        }
      }

      // Keep usage-level semantic highlight stable by collecting identifier
      // tokens inside function signature/body lines too.
      for (let tokenLine = fn.nameLine; tokenLine <= fnEndLine; tokenLine += 1) {
        const tokenSource = lines[tokenLine - 1] || "";
        for (const id of extractIdentifiers(tokenSource)) {
          const hint = /[A-Z_]/.test(id.name[0]) ? "type" : "value";
          tokens.push({
            name: id.name,
            line: tokenLine + lineOffset,
            startCol: id.startCol,
            endCol: id.endCol,
            hint,
          });
        }
      }

      // Reuse declaration parser for function locals so qualifier-heavy and
      // multi-line declarations are captured consistently with file-scope vars.
      let localScanLine = fn.signatureEndLine + 1;
      while (localScanLine <= fnEndLine) {
        const localDecl = parseVariableDeclarationAtLine(lines, localScanLine, fnEndLine);
        if (!localDecl) {
          localScanLine += 1;
          continue;
        }
        for (const item of localDecl.names) {
          const symbolLine = item.line + lineOffset;
          const symbolCol = item.col;
          symbols.push({
            symbolId: symbolId("variable", item.name, fileId, symbolLine, symbolCol),
            fileId,
            kind: "variable",
            name: item.name,
            range: makeRange(symbolLine, symbolCol, symbolLine, symbolCol + item.name.length),
            detail: localDecl.typeName,
            typeRefId: toTypeRefId(localDecl.typeName),
            scopeId: fnScopeId,
            containerSymbolId: fnId,
            sourceKind: "user",
          });
        }
        localScanLine = Math.max(localScanLine + 1, localDecl.endLine + 1);
      }

      const fnScope = localScopes.find((scope) => scope.scopeId === fnScopeId);
      if (fnScope) {
        fnScope.endLine = fnEndLine + lineOffset;
      }
      activeFunctionBodyEnd = Math.max(activeFunctionBodyEnd, fnEndLine);

      i = Math.max(i + 1, fn.signatureEndLine + 1);
      continue;
    }

    // File-scope variable extraction keeps Ctrl+Space useful even before full AST integration.
    if (i > activeFunctionBodyEnd) {
      const globalDecl = parseVariableDeclarationAtLine(lines, i, lineEnd);
      if (globalDecl) {
        for (const item of globalDecl.names) {
          const symbolLine = item.line + lineOffset;
          const symbolCol = item.col;
          symbols.push({
            symbolId: symbolId("variable", item.name, fileId, symbolLine, symbolCol),
            fileId,
            kind: "variable",
            name: item.name,
            range: makeRange(symbolLine, symbolCol, symbolLine, symbolCol + item.name.length),
            detail: globalDecl.typeName,
            typeRefId: toTypeRefId(globalDecl.typeName),
            scopeId: rootScopeId,
            sourceKind: "user",
          });
        }
        i = globalDecl.endLine + 1;
        continue;
      }
    }

    for (const id of extractIdentifiers(lineRaw)) {
      const hint = /[A-Z_]/.test(id.name[0]) ? "type" : "value";
      tokens.push({
        name: id.name,
        line: effectiveLine,
        startCol: id.startCol,
        endCol: id.endCol,
        hint,
      });
    }

    const braces = countBraces(line);
    braceBalance += braces.open;
    braceBalance -= braces.close;
    i += 1;
  }

  if (braceBalance !== 0) {
    diagnostics.push({
      code: "BRACE_UNBALANCED",
      message: "Brace pairs are not balanced.",
      severity: "warning",
      range: makeRange(lineStart + lineOffset, 1, lineEnd + lineOffset, (lines[lineEnd - 1] || "").length + 1),
    });
  }

  const declarationPosition = new Set(
    symbols.map((symbol) => `${symbol.range.start.line}:${symbol.range.start.col}:${symbol.name}`),
  );
  const usageRefKey = new Set<string>();
  for (const token of tokens) {
    const lowered = token.name.toLowerCase();
    if (IDENTIFIER_SKIP_SET.has(lowered)) continue;
    if (declarationPosition.has(`${token.line}:${token.startCol}:${token.name}`)) continue;
    const rawLineNo = token.line - lineOffset;
    if (rawLineNo < 1 || rawLineNo > lines.length) continue;
    const lineText = lines[rawLineNo - 1] || "";
    if (/^\s*#/.test(lineText)) continue;
    const prevChar = lineText[token.startCol - 2] || "";
    if (prevChar === "." || prevChar === ":" || prevChar === "#") continue;

    const scope = findInnermostScope(localScopes, token.line);
    const scopeChain = collectScopeChain(localScopes, scope?.scopeId || null);
    const resolved = resolveUsageSymbol({
      symbols,
      name: token.name,
      line: token.line,
      scopeChain,
    });
    if (!resolved) continue;
    const accessMode = inferAccessMode(lineText, token.startCol, token.endCol);
    const refKind = accessMode === "call"
      ? "call"
      : accessMode === "write"
        ? "write"
        : "read";
    const refId = `refv2:use:${resolved.symbolId}:${fileId}:${token.line}:${token.startCol}:${refKind}`;
    if (usageRefKey.has(refId)) continue;
    usageRefKey.add(refId);
    references.push({
      refId,
      symbolId: resolved.symbolId,
      fileId,
      name: token.name,
      range: makeRange(token.line, token.startCol, token.line, token.endCol),
      refKind,
      accessMode,
      contextScopeId: scope?.scopeId || rootScopeId,
      callsiteId: refKind === "call" ? `callsite:${fileId}:${token.line}:${token.startCol}:${token.name}` : null,
      resolvedSymbolId: resolved.symbolId,
      resolvedOverloadKey: resolved.signatureHash || null,
    });
  }

  for (const sym of symbols) {
    references.push({
      refId: `refv2:def:${sym.symbolId}`,
      symbolId: sym.symbolId,
      fileId: sym.fileId,
      name: sym.name,
      range: sym.range,
      refKind: "definition",
      accessMode: "definition",
      contextScopeId: sym.scopeId || rootScopeId,
      resolvedSymbolId: sym.symbolId,
      resolvedOverloadKey: sym.signatureHash || null,
    });
  }

  return {
    symbols,
    references,
    diagnostics,
    outline,
    tokens,
    localScopes,
  };
}
