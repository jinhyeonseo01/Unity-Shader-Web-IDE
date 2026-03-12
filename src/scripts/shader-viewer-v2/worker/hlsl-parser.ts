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
  resolveCallUsageSymbol,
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

type ParserOutput = ParseHlslResult;

type ParserSession = {
  fileId: string;
  lines: string[];
  lineStart: number;
  lineEnd: number;
  lineOffset: number;
  rootScopeId: string;
  output: ParserOutput;
  macroDefinitions: Map<string, string>;
};

function createParserOutput(
  fileId: string,
  lineStart: number,
  lineEnd: number,
  lineOffset: number,
  rootScopeId: string,
): ParserOutput {
  const localScopes: ViewerV2LocalScope[] = [{
    scopeId: rootScopeId,
    fileId,
    startLine: lineStart + lineOffset,
    endLine: lineEnd + lineOffset,
    kind: "file",
    parentScopeId: null,
  }];
  return {
    symbols: [],
    references: [],
    diagnostics: [],
    outline: [],
    tokens: [],
    localScopes,
  };
}

function resolveBraceBlockEnd(lines: string[], startLine: number, lineEnd: number): number {
  let blockEnd = startLine;
  let depth = 0;
  for (let lineNo = startLine; lineNo <= lineEnd; lineNo += 1) {
    const segment = stripLineComment(lines[lineNo - 1] || "");
    depth += (segment.match(/\{/g) || []).length;
    depth -= (segment.match(/\}/g) || []).length;
    if (depth <= 0 && lineNo > startLine) {
      blockEnd = lineNo;
      break;
    }
  }
  return blockEnd;
}

function resolveFunctionBodyEnd(lines: string[], signatureEndLine: number, lineEnd: number): number {
  let blockDepth = 0;
  let blockStarted = false;
  let fnEndLine = signatureEndLine;
  for (let lineNo = signatureEndLine; lineNo <= lineEnd; lineNo += 1) {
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
  return fnEndLine;
}

function appendIdentifierTokensForLine(
  tokens: ParsedToken[],
  sourceLine: string,
  lineNo: number,
  lineOffset: number,
): void {
  for (const id of extractIdentifiers(sourceLine)) {
    const hint = /[A-Z_]/.test(id.name[0]) ? "type" : "value";
    tokens.push({
      name: id.name,
      line: lineNo + lineOffset,
      startCol: id.startCol,
      endCol: id.endCol,
      hint,
    });
  }
}

function appendIdentifierTokensForRange(
  tokens: ParsedToken[],
  lines: string[],
  startLine: number,
  endLine: number,
  lineOffset: number,
): void {
  for (let tokenLine = startLine; tokenLine <= endLine; tokenLine += 1) {
    appendIdentifierTokensForLine(tokens, lines[tokenLine - 1] || "", tokenLine, lineOffset);
  }
}

function appendStructLikeFieldSymbols(params: {
  session: ParserSession;
  containerSymbolId: string;
  scopeId: string;
  startLine: number;
  endLine: number;
}): void {
  const { session, containerSymbolId, scopeId, startLine, endLine } = params;
  for (let fieldLine = startLine; fieldLine <= endLine; fieldLine += 1) {
    const fieldText = stripLineComment(session.lines[fieldLine - 1] || "");
    const parsedFields = collectStructLikeFieldsFromLine(fieldText, session.macroDefinitions);
    if (parsedFields.length === 0) continue;
    const fallbackCol = Math.max(1, (/[A-Za-z_][A-Za-z0-9_]*/.exec(fieldText)?.index ?? 0) + 1);
    for (const parsedField of parsedFields) {
      const foundCol = fieldText.indexOf(parsedField.name);
      const col = foundCol >= 0 ? foundCol + 1 : fallbackCol;
      session.output.symbols.push({
        symbolId: symbolId("field", parsedField.name, session.fileId, fieldLine + session.lineOffset, col),
        fileId: session.fileId,
        kind: "field",
        name: parsedField.name,
        range: makeRange(
          fieldLine + session.lineOffset,
          col,
          fieldLine + session.lineOffset,
          col + parsedField.name.length,
        ),
        detail: parsedField.typeName,
        typeRefId: toTypeRefId(parsedField.typeName),
        scopeId,
        containerSymbolId,
        sourceKind: "user",
      });
    }
  }
}

function scanTopLevelConstructs(session: ParserSession): { braceBalance: number } {
  let lineCursor = session.lineStart;
  let braceBalance = 0;
  let activeFunctionBodyEnd = 0;

  while (lineCursor <= session.lineEnd) {
    const lineRaw = session.lines[lineCursor - 1] || "";
    const line = stripLineComment(lineRaw);
    const effectiveLine = lineCursor + session.lineOffset;

    const includeMatch = /^\s*#\s*include(?:_with_pragmas)?\s+(?:"([^"]+)"|<([^>]+)>)/.exec(line);
    if (includeMatch) {
      const literal = (includeMatch[1] || includeMatch[2] || "").trim();
      if (literal) {
        const col = line.indexOf(literal) + 1;
        const includeSymbol: ViewerV2Symbol = {
          symbolId: symbolId("include", literal, session.fileId, effectiveLine, col),
          fileId: session.fileId,
          kind: "include",
          name: literal,
          range: makeRange(effectiveLine, col, effectiveLine, col + literal.length),
          detail: "include",
          scopeId: session.rootScopeId,
          sourceKind: "user",
        };
        session.output.symbols.push(includeSymbol);
        session.output.references.push({
          refId: `refv2:include:${includeSymbol.symbolId}`,
          symbolId: includeSymbol.symbolId,
          fileId: session.fileId,
          name: literal,
          range: includeSymbol.range,
          refKind: "include",
          accessMode: "include",
          contextScopeId: session.rootScopeId,
        });
        session.output.outline.push({
          symbolId: includeSymbol.symbolId,
          kind: includeSymbol.kind,
          name: includeSymbol.name,
          range: includeSymbol.range,
        });
      }
    }

    const pragmaMatch = /^\s*#\s*pragma\s+([A-Za-z_][A-Za-z0-9_]*)/.exec(line);
    if (pragmaMatch) {
      const pragma = pragmaMatch[1];
      const col = line.indexOf(pragma) + 1;
      const pragmaSymbol: ViewerV2Symbol = {
        symbolId: symbolId("pragma", pragma, session.fileId, effectiveLine, col),
        fileId: session.fileId,
        kind: "pragma",
        name: pragma,
        range: makeRange(effectiveLine, col, effectiveLine, col + pragma.length),
        detail: "#pragma",
        scopeId: session.rootScopeId,
        sourceKind: "user",
      };
      session.output.symbols.push(pragmaSymbol);
      session.output.outline.push({
        symbolId: pragmaSymbol.symbolId,
        kind: pragmaSymbol.kind,
        name: pragmaSymbol.name,
        range: pragmaSymbol.range,
      });
    }

    const define = parseDefineDirectiveAtLine(session.lines, lineCursor, session.lineEnd);
    if (define) {
      const macro = define.name;
      const col = line.indexOf(macro) + 1;
      const macroSymbol: ViewerV2Symbol = {
        symbolId: symbolId("macro", macro, session.fileId, effectiveLine, col),
        fileId: session.fileId,
        kind: "macro",
        name: macro,
        range: makeRange(effectiveLine, col, effectiveLine, col + macro.length),
        signature: line.trim(),
        signatureHash: hashString(line.trim()),
        detail: "#define macro",
        scopeId: session.rootScopeId,
        sourceKind: "user",
      };
      session.output.symbols.push(macroSymbol);
      session.output.outline.push({
        symbolId: macroSymbol.symbolId,
        kind: macroSymbol.kind,
        name: macroSymbol.name,
        range: macroSymbol.range,
      });
      if (!define.hasParameters) {
        session.macroDefinitions.set(define.name, define.body);
      }
      lineCursor = define.endLine + 1;
      continue;
    }

    const structHeader = parseStructHeaderAtLine(line);
    if (structHeader) {
      let name = String(structHeader.tagName || "").trim();
      const nameCol = line.indexOf(name) + 1;
      const blockEnd = resolveBraceBlockEnd(session.lines, lineCursor, session.lineEnd);

      if (structHeader.isTypedef) {
        const aliasName = parseTypedefStructAliasFromRange(session.lines, lineCursor, blockEnd);
        if (aliasName) {
          name = aliasName;
        }
      }
      if (!name) {
        name = `anonymous_struct_${effectiveLine}`;
      }
      const namePos = findNamePosition(session.lines, lineCursor, blockEnd, name);
      const symbolLine = namePos.line + session.lineOffset;
      const computedNameCol = Math.max(1, namePos.col || nameCol || 1);
      const structId = symbolId("struct", name, session.fileId, symbolLine, computedNameCol);
      const structScopeId = `scope:struct:${session.fileId}:${effectiveLine}`;
      const structSymbol: ViewerV2Symbol = {
        symbolId: structId,
        fileId: session.fileId,
        kind: "struct",
        name,
        range: makeRange(
          symbolLine,
          computedNameCol,
          blockEnd + session.lineOffset,
          (session.lines[blockEnd - 1] || "").length + 1,
        ),
        detail: "Struct",
        typeRefId: toTypeRefId(name),
        scopeId: structScopeId,
        sourceKind: "user",
      };
      session.output.symbols.push(structSymbol);
      session.output.outline.push({
        symbolId: structId,
        kind: "struct",
        name,
        range: structSymbol.range,
      });
      session.output.localScopes.push({
        scopeId: structScopeId,
        fileId: session.fileId,
        parentScopeId: session.rootScopeId,
        startLine: effectiveLine,
        endLine: blockEnd + session.lineOffset,
        kind: "struct",
      });
      appendStructLikeFieldSymbols({
        session,
        containerSymbolId: structId,
        scopeId: structScopeId,
        startLine: lineCursor + 1,
        endLine: blockEnd,
      });
      lineCursor = blockEnd + 1;
      continue;
    }

    const cbufferMatch = /^\s*cbuffer\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(line);
    if (cbufferMatch) {
      const name = cbufferMatch[1];
      const nameCol = line.indexOf(name) + 1;
      const blockEnd = resolveBraceBlockEnd(session.lines, lineCursor, session.lineEnd);
      const scopeId = `scope:cbuffer:${session.fileId}:${effectiveLine}`;
      const cbufferSymbol: ViewerV2Symbol = {
        symbolId: symbolId("cbuffer", name, session.fileId, effectiveLine, nameCol),
        fileId: session.fileId,
        kind: "cbuffer",
        name,
        range: makeRange(
          effectiveLine,
          nameCol,
          blockEnd + session.lineOffset,
          (session.lines[blockEnd - 1] || "").length + 1,
        ),
        detail: "Constant buffer",
        typeRefId: toTypeRefId(name),
        scopeId,
        sourceKind: "user",
      };
      session.output.symbols.push(cbufferSymbol);
      session.output.outline.push({
        symbolId: cbufferSymbol.symbolId,
        kind: cbufferSymbol.kind,
        name,
        range: cbufferSymbol.range,
      });
      session.output.localScopes.push({
        scopeId,
        fileId: session.fileId,
        parentScopeId: session.rootScopeId,
        startLine: effectiveLine,
        endLine: blockEnd + session.lineOffset,
        kind: "cbuffer",
      });
      appendStructLikeFieldSymbols({
        session,
        containerSymbolId: cbufferSymbol.symbolId,
        scopeId,
        startLine: lineCursor + 1,
        endLine: blockEnd,
      });
      lineCursor = blockEnd + 1;
      continue;
    }

    const fn = parseFunction(session.lines, lineCursor, session.lineEnd);
    if (fn) {
      const fnLine = fn.nameLine + session.lineOffset;
      const fnId = symbolId("function", fn.name, session.fileId, fnLine, fn.nameCol);
      const fnScopeId = `scope:function:${session.fileId}:${fnLine}:${fn.name}`;
      const fnSymbol: ViewerV2Symbol = {
        symbolId: fnId,
        fileId: session.fileId,
        kind: "function",
        name: fn.name,
        range: makeRange(fnLine, fn.nameCol, fnLine, fn.nameCol + fn.name.length),
        signature: fn.signature,
        detail: fn.returnType || "Function",
        typeRefId: toTypeRefId(fn.returnType || "unknown"),
        scopeId: fnScopeId,
        overloadGroupId: `ovl:${session.fileId}:${fn.name}`,
        signatureHash: hashString(fn.signature),
        sourceKind: "user",
      };
      session.output.symbols.push(fnSymbol);
      session.output.outline.push({
        symbolId: fnId,
        kind: "function",
        name: fn.name,
        range: fnSymbol.range,
      });
      session.output.localScopes.push({
        scopeId: fnScopeId,
        fileId: session.fileId,
        parentScopeId: session.rootScopeId,
        startLine: fnLine,
        endLine: fn.signatureEndLine + session.lineOffset,
        kind: "function",
      });

      for (const param of parseFunctionParams(session.lines, fn)) {
        const paramLine = param.line + session.lineOffset;
        session.output.symbols.push({
          symbolId: symbolId("parameter", param.name, session.fileId, paramLine, param.col),
          fileId: session.fileId,
          kind: "parameter",
          name: param.name,
          range: makeRange(paramLine, param.col, paramLine, param.col + param.name.length),
          detail: param.typeName,
          typeRefId: toTypeRefId(param.typeName),
          scopeId: fnScopeId,
          containerSymbolId: fnId,
          sourceKind: "user",
        });
      }

      const fnEndLine = resolveFunctionBodyEnd(session.lines, fn.signatureEndLine, session.lineEnd);
      appendIdentifierTokensForRange(
        session.output.tokens,
        session.lines,
        fn.nameLine,
        fnEndLine,
        session.lineOffset,
      );

      let localScanLine = fn.signatureEndLine + 1;
      while (localScanLine <= fnEndLine) {
        const localDecl = parseVariableDeclarationAtLine(session.lines, localScanLine, fnEndLine);
        if (!localDecl) {
          localScanLine += 1;
          continue;
        }
        for (const item of localDecl.names) {
          const symbolLine = item.line + session.lineOffset;
          session.output.symbols.push({
            symbolId: symbolId("variable", item.name, session.fileId, symbolLine, item.col),
            fileId: session.fileId,
            kind: "variable",
            name: item.name,
            range: makeRange(symbolLine, item.col, symbolLine, item.col + item.name.length),
            detail: localDecl.typeName,
            typeRefId: toTypeRefId(localDecl.typeName),
            scopeId: fnScopeId,
            containerSymbolId: fnId,
            sourceKind: "user",
          });
        }
        localScanLine = Math.max(localScanLine + 1, localDecl.endLine + 1);
      }

      const fnScope = session.output.localScopes.find((scope) => scope.scopeId === fnScopeId);
      if (fnScope) {
        fnScope.endLine = fnEndLine + session.lineOffset;
      }
      activeFunctionBodyEnd = Math.max(activeFunctionBodyEnd, fnEndLine);
      lineCursor = Math.max(lineCursor + 1, fn.signatureEndLine + 1);
      continue;
    }

    if (lineCursor > activeFunctionBodyEnd) {
      const globalDecl = parseVariableDeclarationAtLine(session.lines, lineCursor, session.lineEnd);
      if (globalDecl) {
        for (const item of globalDecl.names) {
          const symbolLine = item.line + session.lineOffset;
          session.output.symbols.push({
            symbolId: symbolId("variable", item.name, session.fileId, symbolLine, item.col),
            fileId: session.fileId,
            kind: "variable",
            name: item.name,
            range: makeRange(symbolLine, item.col, symbolLine, item.col + item.name.length),
            detail: globalDecl.typeName,
            typeRefId: toTypeRefId(globalDecl.typeName),
            scopeId: session.rootScopeId,
            sourceKind: "user",
          });
        }
        lineCursor = globalDecl.endLine + 1;
        continue;
      }
    }

    appendIdentifierTokensForLine(session.output.tokens, lineRaw, lineCursor, session.lineOffset);
    const braces = countBraces(line);
    braceBalance += braces.open;
    braceBalance -= braces.close;
    lineCursor += 1;
  }

  return { braceBalance };
}

function appendBraceBalanceDiagnostic(session: ParserSession, braceBalance: number): void {
  if (braceBalance === 0) return;
  session.output.diagnostics.push({
    code: "BRACE_UNBALANCED",
    message: "Brace pairs are not balanced.",
    severity: "warning",
    range: makeRange(
      session.lineStart + session.lineOffset,
      1,
      session.lineEnd + session.lineOffset,
      (session.lines[session.lineEnd - 1] || "").length + 1,
    ),
  });
}

function appendUsageReferences(session: ParserSession): void {
  const declarationPosition = new Set(
    session.output.symbols.map((symbol) => `${symbol.range.start.line}:${symbol.range.start.col}:${symbol.name}`),
  );
  const usageRefKey = new Set<string>();
  for (const token of session.output.tokens) {
    const lowered = token.name.toLowerCase();
    if (IDENTIFIER_SKIP_SET.has(lowered)) continue;
    if (declarationPosition.has(`${token.line}:${token.startCol}:${token.name}`)) continue;
    const rawLineNo = token.line - session.lineOffset;
    if (rawLineNo < 1 || rawLineNo > session.lines.length) continue;
    const lineText = session.lines[rawLineNo - 1] || "";
    if (/^\s*#/.test(lineText)) continue;
    const prevChar = lineText[token.startCol - 2] || "";
    if (prevChar === "." || prevChar === ":" || prevChar === "#") continue;

    const scope = findInnermostScope(session.output.localScopes, token.line);
    const scopeChain = collectScopeChain(session.output.localScopes, scope?.scopeId || null);
    const accessMode = inferAccessMode(lineText, token.startCol, token.endCol);
    const resolved = accessMode === "call"
      ? resolveCallUsageSymbol({
        symbols: session.output.symbols,
        name: token.name,
        line: token.line,
        lineText,
        endCol: token.endCol,
        scopeChain,
        currentFileId: session.fileId,
      })
      : resolveUsageSymbol({
        symbols: session.output.symbols,
        name: token.name,
        line: token.line,
        scopeChain,
        accessMode,
      });
    if (!resolved) continue;
    const refKind = accessMode === "call"
      ? "call"
      : accessMode === "write"
        ? "write"
        : "read";
    const refId = `refv2:use:${resolved.symbolId}:${session.fileId}:${token.line}:${token.startCol}:${refKind}`;
    if (usageRefKey.has(refId)) continue;
    usageRefKey.add(refId);
    session.output.references.push({
      refId,
      symbolId: resolved.symbolId,
      fileId: session.fileId,
      name: token.name,
      range: makeRange(token.line, token.startCol, token.line, token.endCol),
      refKind,
      accessMode,
      contextScopeId: scope?.scopeId || session.rootScopeId,
      callsiteId: refKind === "call" ? `callsite:${session.fileId}:${token.line}:${token.startCol}:${token.name}` : null,
      resolvedSymbolId: resolved.symbolId,
      resolvedOverloadKey: resolved.signatureHash || null,
    });
  }
}

function appendDefinitionReferences(session: ParserSession): void {
  for (const symbol of session.output.symbols) {
    session.output.references.push({
      refId: `refv2:def:${symbol.symbolId}`,
      symbolId: symbol.symbolId,
      fileId: symbol.fileId,
      name: symbol.name,
      range: symbol.range,
      refKind: "definition",
      accessMode: "definition",
      contextScopeId: symbol.scopeId || session.rootScopeId,
      resolvedSymbolId: symbol.symbolId,
      resolvedOverloadKey: symbol.signatureHash || null,
    });
  }
}

export function parseHlslWithFallback(options: ParseOptions): ParseHlslResult {
  const fileId = options.fileId;
  const source = options.source.replace(/\r\n/g, "\n");
  const lines = maskCommentsPreserveLayout(source).split("\n");
  const lineStart = options.lineLimit?.start || 1;
  const lineEnd = options.lineLimit?.end || lines.length;
  const lineOffset = options.lineOffset || 0;
  const rootScopeId = `scope:file:${fileId}:${lineStart}-${lineEnd}`;
  const session: ParserSession = {
    fileId,
    lines,
    lineStart,
    lineEnd,
    lineOffset,
    rootScopeId,
    output: createParserOutput(fileId, lineStart, lineEnd, lineOffset, rootScopeId),
    macroDefinitions: new Map<string, string>(),
  };

  const { braceBalance } = scanTopLevelConstructs(session);
  appendBraceBalanceDiagnostic(session, braceBalance);
  appendUsageReferences(session);
  appendDefinitionReferences(session);
  return session.output;
}
