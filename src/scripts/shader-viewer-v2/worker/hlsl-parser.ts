import type {
  ViewerV2Diagnostic,
  ViewerV2LocalScope,
  ViewerV2OutlineItem,
  ViewerV2Reference,
  ViewerV2Symbol,
} from "../types";
import type { ParsedToken } from "./types";
import {
  collectStructLikeFieldsFromLine,
  findNamePosition,
  parseDefineDirectiveAtLine,
  parseStructHeaderAtLine,
  parseTypedefStructAliasFromRange,
  parseVariableDeclarationAtLine,
} from "./hlsl-parser-declarations";
import {
  countBraces,
  hashString,
  makeRange,
  stripLineComment,
  symbolId,
  toTypeRefId,
} from "./hlsl-parser-shared";
import { parseFunction, parseFunctionParams } from "./hlsl-parser-signatures";
import {
  collectScopeChain,
  extractIdentifiers,
  findInnermostScope,
  IDENTIFIER_SKIP_SET,
  inferAccessMode,
  resolveUsageSymbol,
} from "./hlsl-parser-usage";
import { maskCommentsPreserveLayout } from "./semantic/text-mask";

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
