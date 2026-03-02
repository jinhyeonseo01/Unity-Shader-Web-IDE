import type {
  ViewerV2Diagnostic,
  ViewerV2LocalScope,
  ViewerV2OutlineItem,
  ViewerV2Reference,
  ViewerV2Symbol,
} from "../types";
import type { ParsedToken } from "./types";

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
  const lines = source.split("\n");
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
  while (i <= lineEnd) {
    const lineRaw = lines[i - 1] || "";
    const line = stripLineComment(lineRaw);
    const effectiveLine = i + lineOffset;

    const includeMatch = /^\s*#\s*include(?:_with_pragmas)?\s+"([^"]+)"/.exec(line);
    if (includeMatch) {
      const literal = includeMatch[1];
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

    const macroMatch = /^\s*#\s*define\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(line);
    if (macroMatch) {
      const macro = macroMatch[1];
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
    }

    const structMatch = /^\s*struct\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(line);
    if (structMatch) {
      const name = structMatch[1];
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

      const structId = symbolId("struct", name, fileId, effectiveLine, nameCol);
      const structScopeId = `scope:struct:${fileId}:${effectiveLine}`;
      const structSymbol: ViewerV2Symbol = {
        symbolId: structId,
        fileId,
        kind: "struct",
        name,
        range: makeRange(
          effectiveLine,
          nameCol,
          blockEnd + lineOffset,
          (lines[blockEnd - 1] || "").length + 1,
        ),
        detail: "Struct",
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
        const fieldMatch = /^\s*([A-Za-z_][A-Za-z0-9_<>\[\]]*)\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?::[^;]+)?;/.exec(fieldText);
        if (!fieldMatch) continue;
        const fieldName = fieldMatch[2];
        const col = fieldText.indexOf(fieldName) + 1;
        const sym: ViewerV2Symbol = {
          symbolId: symbolId("field", fieldName, fileId, fieldLine + lineOffset, col),
          fileId,
          kind: "field",
          name: fieldName,
          range: makeRange(fieldLine + lineOffset, col, fieldLine + lineOffset, col + fieldName.length),
          detail: fieldMatch[1],
          scopeId: structScopeId,
          containerSymbolId: structId,
          sourceKind: "user",
        };
        symbols.push(sym);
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
        endLine: fn.signatureEndLine + lineOffset + 2000,
        kind: "function",
      });

      const rawParams = fn.params
        .split(",")
        .map((part) => part.trim())
        .filter(Boolean);
      for (const rawParam of rawParams) {
        const words = rawParam.split(/\s+/).filter(Boolean);
        const paramName = words.at(-1);
        if (!paramName || !/^[A-Za-z_][A-Za-z0-9_]*$/.test(paramName)) continue;
        const col = fn.signature.indexOf(paramName);
        const paramCol = col >= 0 ? fn.nameCol + col : fn.nameCol;
        symbols.push({
          symbolId: symbolId("parameter", paramName, fileId, fnLine, paramCol),
          fileId,
          kind: "parameter",
          name: paramName,
          range: makeRange(fnLine, paramCol, fnLine, paramCol + paramName.length),
          detail: words.slice(0, -1).join(" "),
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

        const localVarRegex = /^\s*([A-Za-z_][A-Za-z0-9_<>\[\]]*)\s+([A-Za-z_][A-Za-z0-9_]*)\s*(=.*)?;/.exec(segment);
        if (localVarRegex && blockStarted) {
          const localName = localVarRegex[2];
          const col = segment.indexOf(localName) + 1;
          symbols.push({
            symbolId: symbolId("variable", localName, fileId, lineNo + lineOffset, col),
            fileId,
            kind: "variable",
            name: localName,
            range: makeRange(lineNo + lineOffset, col, lineNo + lineOffset, col + localName.length),
            detail: localVarRegex[1],
            scopeId: fnScopeId,
            containerSymbolId: fnId,
            sourceKind: "user",
          });
        }

        if (blockStarted && blockDepth <= 0) {
          fnEndLine = lineNo;
          break;
        }
      }
      const fnScope = localScopes.find((scope) => scope.scopeId === fnScopeId);
      if (fnScope) {
        fnScope.endLine = fnEndLine + lineOffset;
      }

      i = Math.max(i + 1, fn.signatureEndLine + 1);
      continue;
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

