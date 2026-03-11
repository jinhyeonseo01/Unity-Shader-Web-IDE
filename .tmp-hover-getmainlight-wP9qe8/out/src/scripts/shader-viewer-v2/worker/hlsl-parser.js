"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseHlslWithFallback = parseHlslWithFallback;
const hlsl_parser_declarations_1 = require("./hlsl-parser-declarations");
const hlsl_parser_shared_1 = require("./hlsl-parser-shared");
const hlsl_parser_signatures_1 = require("./hlsl-parser-signatures");
const hlsl_parser_usage_1 = require("./hlsl-parser-usage");
const text_mask_1 = require("./semantic/text-mask");
function createParserOutput(fileId, lineStart, lineEnd, lineOffset, rootScopeId) {
    const localScopes = [{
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
function resolveBraceBlockEnd(lines, startLine, lineEnd) {
    let blockEnd = startLine;
    let depth = 0;
    for (let lineNo = startLine; lineNo <= lineEnd; lineNo += 1) {
        const segment = (0, hlsl_parser_shared_1.stripLineComment)(lines[lineNo - 1] || "");
        depth += (segment.match(/\{/g) || []).length;
        depth -= (segment.match(/\}/g) || []).length;
        if (depth <= 0 && lineNo > startLine) {
            blockEnd = lineNo;
            break;
        }
    }
    return blockEnd;
}
function resolveFunctionBodyEnd(lines, signatureEndLine, lineEnd) {
    let blockDepth = 0;
    let blockStarted = false;
    let fnEndLine = signatureEndLine;
    for (let lineNo = signatureEndLine; lineNo <= lineEnd; lineNo += 1) {
        const segment = (0, hlsl_parser_shared_1.stripLineComment)(lines[lineNo - 1] || "");
        const braces = (0, hlsl_parser_shared_1.countBraces)(segment);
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
function appendIdentifierTokensForLine(tokens, sourceLine, lineNo, lineOffset) {
    for (const id of (0, hlsl_parser_usage_1.extractIdentifiers)(sourceLine)) {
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
function appendIdentifierTokensForRange(tokens, lines, startLine, endLine, lineOffset) {
    for (let tokenLine = startLine; tokenLine <= endLine; tokenLine += 1) {
        appendIdentifierTokensForLine(tokens, lines[tokenLine - 1] || "", tokenLine, lineOffset);
    }
}
function appendStructLikeFieldSymbols(params) {
    const { session, containerSymbolId, scopeId, startLine, endLine } = params;
    for (let fieldLine = startLine; fieldLine <= endLine; fieldLine += 1) {
        const fieldText = (0, hlsl_parser_shared_1.stripLineComment)(session.lines[fieldLine - 1] || "");
        const parsedFields = (0, hlsl_parser_declarations_1.collectStructLikeFieldsFromLine)(fieldText, session.macroDefinitions);
        if (parsedFields.length === 0)
            continue;
        const fallbackCol = Math.max(1, (/[A-Za-z_][A-Za-z0-9_]*/.exec(fieldText)?.index ?? 0) + 1);
        for (const parsedField of parsedFields) {
            const foundCol = fieldText.indexOf(parsedField.name);
            const col = foundCol >= 0 ? foundCol + 1 : fallbackCol;
            session.output.symbols.push({
                symbolId: (0, hlsl_parser_shared_1.symbolId)("field", parsedField.name, session.fileId, fieldLine + session.lineOffset, col),
                fileId: session.fileId,
                kind: "field",
                name: parsedField.name,
                range: (0, hlsl_parser_shared_1.makeRange)(fieldLine + session.lineOffset, col, fieldLine + session.lineOffset, col + parsedField.name.length),
                detail: parsedField.typeName,
                typeRefId: (0, hlsl_parser_shared_1.toTypeRefId)(parsedField.typeName),
                scopeId,
                containerSymbolId,
                sourceKind: "user",
            });
        }
    }
}
function scanTopLevelConstructs(session) {
    let lineCursor = session.lineStart;
    let braceBalance = 0;
    let activeFunctionBodyEnd = 0;
    while (lineCursor <= session.lineEnd) {
        const lineRaw = session.lines[lineCursor - 1] || "";
        const line = (0, hlsl_parser_shared_1.stripLineComment)(lineRaw);
        const effectiveLine = lineCursor + session.lineOffset;
        const includeMatch = /^\s*#\s*include(?:_with_pragmas)?\s+(?:"([^"]+)"|<([^>]+)>)/.exec(line);
        if (includeMatch) {
            const literal = (includeMatch[1] || includeMatch[2] || "").trim();
            if (literal) {
                const col = line.indexOf(literal) + 1;
                const includeSymbol = {
                    symbolId: (0, hlsl_parser_shared_1.symbolId)("include", literal, session.fileId, effectiveLine, col),
                    fileId: session.fileId,
                    kind: "include",
                    name: literal,
                    range: (0, hlsl_parser_shared_1.makeRange)(effectiveLine, col, effectiveLine, col + literal.length),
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
            const pragmaSymbol = {
                symbolId: (0, hlsl_parser_shared_1.symbolId)("pragma", pragma, session.fileId, effectiveLine, col),
                fileId: session.fileId,
                kind: "pragma",
                name: pragma,
                range: (0, hlsl_parser_shared_1.makeRange)(effectiveLine, col, effectiveLine, col + pragma.length),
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
        const define = (0, hlsl_parser_declarations_1.parseDefineDirectiveAtLine)(session.lines, lineCursor, session.lineEnd);
        if (define) {
            const macro = define.name;
            const col = line.indexOf(macro) + 1;
            const macroSymbol = {
                symbolId: (0, hlsl_parser_shared_1.symbolId)("macro", macro, session.fileId, effectiveLine, col),
                fileId: session.fileId,
                kind: "macro",
                name: macro,
                range: (0, hlsl_parser_shared_1.makeRange)(effectiveLine, col, effectiveLine, col + macro.length),
                signature: line.trim(),
                signatureHash: (0, hlsl_parser_shared_1.hashString)(line.trim()),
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
        const structHeader = (0, hlsl_parser_declarations_1.parseStructHeaderAtLine)(line);
        if (structHeader) {
            let name = String(structHeader.tagName || "").trim();
            const nameCol = line.indexOf(name) + 1;
            const blockEnd = resolveBraceBlockEnd(session.lines, lineCursor, session.lineEnd);
            if (structHeader.isTypedef) {
                const aliasName = (0, hlsl_parser_declarations_1.parseTypedefStructAliasFromRange)(session.lines, lineCursor, blockEnd);
                if (aliasName) {
                    name = aliasName;
                }
            }
            if (!name) {
                name = `anonymous_struct_${effectiveLine}`;
            }
            const namePos = (0, hlsl_parser_declarations_1.findNamePosition)(session.lines, lineCursor, blockEnd, name);
            const symbolLine = namePos.line + session.lineOffset;
            const computedNameCol = Math.max(1, namePos.col || nameCol || 1);
            const structId = (0, hlsl_parser_shared_1.symbolId)("struct", name, session.fileId, symbolLine, computedNameCol);
            const structScopeId = `scope:struct:${session.fileId}:${effectiveLine}`;
            const structSymbol = {
                symbolId: structId,
                fileId: session.fileId,
                kind: "struct",
                name,
                range: (0, hlsl_parser_shared_1.makeRange)(symbolLine, computedNameCol, blockEnd + session.lineOffset, (session.lines[blockEnd - 1] || "").length + 1),
                detail: "Struct",
                typeRefId: (0, hlsl_parser_shared_1.toTypeRefId)(name),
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
            const cbufferSymbol = {
                symbolId: (0, hlsl_parser_shared_1.symbolId)("cbuffer", name, session.fileId, effectiveLine, nameCol),
                fileId: session.fileId,
                kind: "cbuffer",
                name,
                range: (0, hlsl_parser_shared_1.makeRange)(effectiveLine, nameCol, blockEnd + session.lineOffset, (session.lines[blockEnd - 1] || "").length + 1),
                detail: "Constant buffer",
                typeRefId: (0, hlsl_parser_shared_1.toTypeRefId)(name),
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
        const fn = (0, hlsl_parser_signatures_1.parseFunction)(session.lines, lineCursor, session.lineEnd);
        if (fn) {
            const fnLine = fn.nameLine + session.lineOffset;
            const fnId = (0, hlsl_parser_shared_1.symbolId)("function", fn.name, session.fileId, fnLine, fn.nameCol);
            const fnScopeId = `scope:function:${session.fileId}:${fnLine}:${fn.name}`;
            const fnSymbol = {
                symbolId: fnId,
                fileId: session.fileId,
                kind: "function",
                name: fn.name,
                range: (0, hlsl_parser_shared_1.makeRange)(fnLine, fn.nameCol, fnLine, fn.nameCol + fn.name.length),
                signature: fn.signature,
                detail: fn.returnType || "Function",
                typeRefId: (0, hlsl_parser_shared_1.toTypeRefId)(fn.returnType || "unknown"),
                scopeId: fnScopeId,
                overloadGroupId: `ovl:${session.fileId}:${fn.name}`,
                signatureHash: (0, hlsl_parser_shared_1.hashString)(fn.signature),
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
            for (const param of (0, hlsl_parser_signatures_1.parseFunctionParams)(session.lines, fn)) {
                const paramLine = param.line + session.lineOffset;
                session.output.symbols.push({
                    symbolId: (0, hlsl_parser_shared_1.symbolId)("parameter", param.name, session.fileId, paramLine, param.col),
                    fileId: session.fileId,
                    kind: "parameter",
                    name: param.name,
                    range: (0, hlsl_parser_shared_1.makeRange)(paramLine, param.col, paramLine, param.col + param.name.length),
                    detail: param.typeName,
                    typeRefId: (0, hlsl_parser_shared_1.toTypeRefId)(param.typeName),
                    scopeId: fnScopeId,
                    containerSymbolId: fnId,
                    sourceKind: "user",
                });
            }
            const fnEndLine = resolveFunctionBodyEnd(session.lines, fn.signatureEndLine, session.lineEnd);
            appendIdentifierTokensForRange(session.output.tokens, session.lines, fn.nameLine, fnEndLine, session.lineOffset);
            let localScanLine = fn.signatureEndLine + 1;
            while (localScanLine <= fnEndLine) {
                const localDecl = (0, hlsl_parser_declarations_1.parseVariableDeclarationAtLine)(session.lines, localScanLine, fnEndLine);
                if (!localDecl) {
                    localScanLine += 1;
                    continue;
                }
                for (const item of localDecl.names) {
                    const symbolLine = item.line + session.lineOffset;
                    session.output.symbols.push({
                        symbolId: (0, hlsl_parser_shared_1.symbolId)("variable", item.name, session.fileId, symbolLine, item.col),
                        fileId: session.fileId,
                        kind: "variable",
                        name: item.name,
                        range: (0, hlsl_parser_shared_1.makeRange)(symbolLine, item.col, symbolLine, item.col + item.name.length),
                        detail: localDecl.typeName,
                        typeRefId: (0, hlsl_parser_shared_1.toTypeRefId)(localDecl.typeName),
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
            const globalDecl = (0, hlsl_parser_declarations_1.parseVariableDeclarationAtLine)(session.lines, lineCursor, session.lineEnd);
            if (globalDecl) {
                for (const item of globalDecl.names) {
                    const symbolLine = item.line + session.lineOffset;
                    session.output.symbols.push({
                        symbolId: (0, hlsl_parser_shared_1.symbolId)("variable", item.name, session.fileId, symbolLine, item.col),
                        fileId: session.fileId,
                        kind: "variable",
                        name: item.name,
                        range: (0, hlsl_parser_shared_1.makeRange)(symbolLine, item.col, symbolLine, item.col + item.name.length),
                        detail: globalDecl.typeName,
                        typeRefId: (0, hlsl_parser_shared_1.toTypeRefId)(globalDecl.typeName),
                        scopeId: session.rootScopeId,
                        sourceKind: "user",
                    });
                }
                lineCursor = globalDecl.endLine + 1;
                continue;
            }
        }
        appendIdentifierTokensForLine(session.output.tokens, lineRaw, lineCursor, session.lineOffset);
        const braces = (0, hlsl_parser_shared_1.countBraces)(line);
        braceBalance += braces.open;
        braceBalance -= braces.close;
        lineCursor += 1;
    }
    return { braceBalance };
}
function appendBraceBalanceDiagnostic(session, braceBalance) {
    if (braceBalance === 0)
        return;
    session.output.diagnostics.push({
        code: "BRACE_UNBALANCED",
        message: "Brace pairs are not balanced.",
        severity: "warning",
        range: (0, hlsl_parser_shared_1.makeRange)(session.lineStart + session.lineOffset, 1, session.lineEnd + session.lineOffset, (session.lines[session.lineEnd - 1] || "").length + 1),
    });
}
function appendUsageReferences(session) {
    const declarationPosition = new Set(session.output.symbols.map((symbol) => `${symbol.range.start.line}:${symbol.range.start.col}:${symbol.name}`));
    const usageRefKey = new Set();
    for (const token of session.output.tokens) {
        const lowered = token.name.toLowerCase();
        if (hlsl_parser_usage_1.IDENTIFIER_SKIP_SET.has(lowered))
            continue;
        if (declarationPosition.has(`${token.line}:${token.startCol}:${token.name}`))
            continue;
        const rawLineNo = token.line - session.lineOffset;
        if (rawLineNo < 1 || rawLineNo > session.lines.length)
            continue;
        const lineText = session.lines[rawLineNo - 1] || "";
        if (/^\s*#/.test(lineText))
            continue;
        const prevChar = lineText[token.startCol - 2] || "";
        if (prevChar === "." || prevChar === ":" || prevChar === "#")
            continue;
        const scope = (0, hlsl_parser_usage_1.findInnermostScope)(session.output.localScopes, token.line);
        const scopeChain = (0, hlsl_parser_usage_1.collectScopeChain)(session.output.localScopes, scope?.scopeId || null);
        const accessMode = (0, hlsl_parser_usage_1.inferAccessMode)(lineText, token.startCol, token.endCol);
        const resolved = (0, hlsl_parser_usage_1.resolveUsageSymbol)({
            symbols: session.output.symbols,
            name: token.name,
            line: token.line,
            scopeChain,
            accessMode,
        });
        if (!resolved)
            continue;
        if (accessMode === "call" && !(0, hlsl_parser_usage_1.isCallableSymbolKind)(resolved.kind))
            continue;
        const refKind = accessMode === "call"
            ? "call"
            : accessMode === "write"
                ? "write"
                : "read";
        const refId = `refv2:use:${resolved.symbolId}:${session.fileId}:${token.line}:${token.startCol}:${refKind}`;
        if (usageRefKey.has(refId))
            continue;
        usageRefKey.add(refId);
        session.output.references.push({
            refId,
            symbolId: resolved.symbolId,
            fileId: session.fileId,
            name: token.name,
            range: (0, hlsl_parser_shared_1.makeRange)(token.line, token.startCol, token.line, token.endCol),
            refKind,
            accessMode,
            contextScopeId: scope?.scopeId || session.rootScopeId,
            callsiteId: refKind === "call" ? `callsite:${session.fileId}:${token.line}:${token.startCol}:${token.name}` : null,
            resolvedSymbolId: resolved.symbolId,
            resolvedOverloadKey: resolved.signatureHash || null,
        });
    }
}
function appendDefinitionReferences(session) {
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
function parseHlslWithFallback(options) {
    const fileId = options.fileId;
    const source = options.source.replace(/\r\n/g, "\n");
    const lines = (0, text_mask_1.maskCommentsPreserveLayout)(source).split("\n");
    const lineStart = options.lineLimit?.start || 1;
    const lineEnd = options.lineLimit?.end || lines.length;
    const lineOffset = options.lineOffset || 0;
    const rootScopeId = `scope:file:${fileId}:${lineStart}-${lineEnd}`;
    const session = {
        fileId,
        lines,
        lineStart,
        lineEnd,
        lineOffset,
        rootScopeId,
        output: createParserOutput(fileId, lineStart, lineEnd, lineOffset, rootScopeId),
        macroDefinitions: new Map(),
    };
    const { braceBalance } = scanTopLevelConstructs(session);
    appendBraceBalanceDiagnostic(session, braceBalance);
    appendUsageReferences(session);
    appendDefinitionReferences(session);
    return session.output;
}
