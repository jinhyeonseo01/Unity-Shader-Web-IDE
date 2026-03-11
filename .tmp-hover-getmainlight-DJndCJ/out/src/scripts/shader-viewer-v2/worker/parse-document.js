"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseDocument = parseDocument;
const shaderlab_router_1 = require("./shaderlab-router");
const hlsl_ast_adapter_1 = require("./ast/hlsl-ast-adapter");
const hlsl_preprocessor_1 = require("./preprocess/hlsl-preprocessor");
const builder_1 = require("./semantic-ir/builder");
function hashString(input) {
    let hash = 2166136261;
    for (let i = 0; i < input.length; i += 1) {
        hash ^= input.charCodeAt(i);
        hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
    }
    return `h${(hash >>> 0).toString(16)}`;
}
function parseTokenOnlyDocument(params) {
    const source = params.source.replace(/\r\n/g, "\n");
    const lines = source.split("\n");
    const tokens = [];
    for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
        const line = lines[lineNo - 1] || "";
        const preprocessor = /^\s*#/.test(line);
        const directive = /^\s*#\s*([A-Za-z_][A-Za-z0-9_]*)/.exec(line);
        const directiveName = String(directive?.[1] || "").toLowerCase();
        const regex = /\b[A-Za-z_][A-Za-z0-9_]*\b/g;
        let match = null;
        while ((match = regex.exec(line)) !== null) {
            const name = match[0];
            const lowered = name.toLowerCase();
            const tail = line.slice(match.index + name.length);
            const hint = preprocessor
                ? ((lowered === directiveName || lowered === "defined") ? "pragma" : "macro")
                : (/^\s*\(/.test(tail) ? "function" : (/[A-Z]/.test(name[0]) ? "type" : "value"));
            tokens.push({
                name,
                line: lineNo,
                startCol: match.index + 1,
                endCol: match.index + name.length + 1,
                hint,
            });
        }
    }
    const localScopes = [
        {
            scopeId: `scope:file:${params.fileId}`,
            fileId: params.fileId,
            parentScopeId: null,
            startLine: 1,
            endLine: Math.max(1, lines.length),
            kind: "file",
        },
    ];
    const semanticIr = (0, builder_1.buildSemanticIr)({
        fileId: params.fileId,
        symbols: [],
        references: [],
        localScopes,
    });
    return {
        fileId: params.fileId,
        language: params.language,
        version: params.version,
        ast: {
            parser: "token-only",
            sourceHash: hashString(source),
            lineCount: lines.length,
            version: params.version,
        },
        preprocess: {
            activeLines: new Set(),
            inactiveLines: new Set(),
            externalDefines: new Set(),
            defines: new Set(),
            activeDefineTable: new Map(),
            includeDirectives: [],
            hasUnbalancedConditionals: false,
            branchFrames: [],
            lineStates: new Map(),
            ...params.preprocess,
        },
        source,
        lines,
        symbols: [],
        references: [],
        diagnostics: [],
        outline: [],
        tokens,
        blockMap: [],
        sourceMap: [],
        localScopes,
        semanticIr,
        degradedMode: true,
        degradedReason: "parse-failed",
    };
}
function branchStateAtLine(preprocess, lineNo) {
    const lineState = preprocess.lineStates.get(lineNo);
    if (lineState) {
        return {
            branchState: lineState.branchState,
            guardExpr: lineState.guardExpr || null,
        };
    }
    if (preprocess.activeLines.has(lineNo))
        return { branchState: "active", guardExpr: null };
    if (preprocess.inactiveLines.has(lineNo))
        return { branchState: "inactive", guardExpr: null };
    return { branchState: "unknown", guardExpr: null };
}
function buildSymbolKey(symbol) {
    const signature = String(symbol.signature || "").trim();
    const container = String(symbol.containerSymbolId || "");
    const scope = String(symbol.scopeId || "");
    return `${symbol.kind}:${symbol.fileId}:${symbol.name}:${signature}:${container}:${scope}`;
}
function annotateSymbols(symbols, preprocess) {
    return symbols.map((symbol) => {
        const lineState = branchStateAtLine(preprocess, symbol.range.start.line);
        const phase = symbol.kind === "function" || symbol.kind === "struct" || symbol.kind === "cbuffer"
            ? "definition"
            : "declaration";
        return {
            ...symbol,
            symbolKey: symbol.symbolKey || buildSymbolKey(symbol),
            branchState: symbol.branchState || lineState.branchState,
            guardExpr: symbol.guardExpr ?? lineState.guardExpr,
            declContext: symbol.declContext || {
                phase,
                scopePath: symbol.scopeId ? [symbol.scopeId] : undefined,
            },
        };
    });
}
function annotateReferences(references, preprocess, symbolsById) {
    return references.map((reference) => {
        const lineState = branchStateAtLine(preprocess, reference.range.start.line);
        const target = symbolsById.get(reference.symbolId);
        return {
            ...reference,
            resolvedSymbolId: reference.resolvedSymbolId || target?.symbolId || null,
            resolvedOverloadKey: reference.resolvedOverloadKey || target?.signatureHash || null,
            branchState: reference.branchState || lineState.branchState,
            callsiteId: reference.callsiteId || (reference.refKind === "call"
                ? `callsite:${reference.fileId}:${reference.range.start.line}:${reference.range.start.col}:${reference.name}`
                : null),
        };
    });
}
function parseDocument(params) {
    let normalizedSource = params.source;
    let preprocess = null;
    try {
        normalizedSource = params.source.replace(/\r\n/g, "\n");
        const lines = normalizedSource.split("\n");
        // Keep preprocessor state for diagnostics/routing, but retain full symbols/tokens
        // so completion/highlighting stays stable even when build-time defines are unknown.
        preprocess = params.preprocessOverride || (0, hlsl_preprocessor_1.preprocessHlslSource)({
            fileId: params.fileId,
            source: normalizedSource,
            includeGraph: params.includeGraph || [],
            externalDefines: params.externalDefines,
        });
        if (params.language === "hlsl") {
            const hlsl = (0, hlsl_ast_adapter_1.parseHlslWithAstAdapter)({
                fileId: params.fileId,
                source: normalizedSource,
                version: params.version,
                lineOffset: 0,
                lineLimit: null,
                previousAst: params.previousAst || null,
            });
            const symbols = annotateSymbols(hlsl.symbols, preprocess);
            const symbolById = new Map(symbols.map((item) => [item.symbolId, item]));
            const references = annotateReferences(hlsl.references, preprocess, symbolById);
            const semanticIr = (0, builder_1.buildSemanticIr)({
                fileId: params.fileId,
                symbols,
                references,
                localScopes: hlsl.localScopes,
            });
            return {
                fileId: params.fileId,
                language: params.language,
                version: params.version,
                ast: hlsl.ast,
                preprocess,
                source: normalizedSource,
                lines,
                symbols,
                references,
                diagnostics: hlsl.diagnostics,
                outline: hlsl.outline,
                tokens: hlsl.tokens,
                blockMap: [],
                sourceMap: [],
                localScopes: hlsl.localScopes,
                semanticIr,
                degradedMode: false,
                degradedReason: null,
            };
        }
        const router = (0, shaderlab_router_1.parseShaderLabScopeRouter)(params.fileId, normalizedSource);
        const allSymbols = [...router.shaderlabSymbols];
        const allOutline = [...router.shaderlabOutline];
        const allReferences = [];
        const allDiagnostics = [];
        const allTokens = [];
        const allScopes = [...router.localScopes];
        const shaderlabAst = {
            parser: "fallback-regex",
            sourceHash: `router:${params.version}:${params.fileId}`,
            lineCount: lines.length,
            version: params.version,
        };
        for (const block of router.blockMap) {
            if (block.contentStartLine > block.contentEndLine)
                continue;
            const hlsl = (0, hlsl_ast_adapter_1.parseHlslWithAstAdapter)({
                fileId: params.fileId,
                source: normalizedSource,
                version: params.version,
                lineOffset: 0,
                lineLimit: {
                    start: block.contentStartLine,
                    end: block.contentEndLine,
                },
                previousAst: params.previousAst || null,
            });
            allSymbols.push(...hlsl.symbols);
            allOutline.push(...hlsl.outline);
            allReferences.push(...hlsl.references);
            allDiagnostics.push(...hlsl.diagnostics);
            allTokens.push(...hlsl.tokens);
            allScopes.push(...hlsl.localScopes);
        }
        const symbols = annotateSymbols(allSymbols, preprocess);
        const symbolById = new Map(symbols.map((item) => [item.symbolId, item]));
        const references = annotateReferences(allReferences, preprocess, symbolById);
        const semanticIr = (0, builder_1.buildSemanticIr)({
            fileId: params.fileId,
            symbols,
            references,
            localScopes: allScopes,
        });
        return {
            fileId: params.fileId,
            language: params.language,
            version: params.version,
            ast: shaderlabAst,
            preprocess,
            source: normalizedSource,
            lines,
            symbols,
            references,
            diagnostics: allDiagnostics,
            outline: allOutline,
            tokens: allTokens,
            blockMap: router.blockMap,
            sourceMap: router.sourceMap,
            localScopes: allScopes,
            semanticIr,
            degradedMode: false,
            degradedReason: null,
        };
    }
    catch {
        return parseTokenOnlyDocument({
            fileId: params.fileId,
            language: params.language,
            source: normalizedSource,
            version: params.version,
            preprocess,
        });
    }
}
