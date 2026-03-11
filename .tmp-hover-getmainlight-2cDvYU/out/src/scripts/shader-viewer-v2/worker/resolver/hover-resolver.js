"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.resolveHover = resolveHover;
const shared_1 = require("../providers/shared");
const query_engine_1 = require("../semantic/query-engine");
const symbol_visibility_1 = require("../semantic/symbol-visibility");
function isCallableSymbol(symbol) {
    return symbol.kind === "function" || symbol.kind === "intrinsic";
}
function isTypeLikeSymbol(symbol) {
    return symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer";
}
function isBuiltinIntrinsicSymbol(symbol) {
    return symbol.kind === "intrinsic" && (0, symbol_visibility_1.isBuiltinSymbol)(symbol);
}
function resolveSymbolFileLanguage(store, symbol) {
    if (symbol.fileId === "__builtin__")
        return "builtin";
    const file = store.getConfig().files.find((entry) => entry.fileId === symbol.fileId);
    if (file?.language)
        return file.language;
    if (/\.shader$/i.test(symbol.fileId))
        return "shaderlab";
    if (/\.(hlsl|hlsli|cg|cginc|compute)$/i.test(symbol.fileId))
        return "hlsl";
    return "unknown";
}
function filterHoverCandidates(symbols, contextKind) {
    if (symbols.length === 0)
        return symbols;
    if (contextKind === "TypePos") {
        const typeSymbols = symbols.filter(isTypeLikeSymbol);
        return typeSymbols.length > 0 ? typeSymbols : symbols;
    }
    if (contextKind === "MemberAccess") {
        const fieldSymbols = symbols.filter((symbol) => symbol.kind === "field");
        return fieldSymbols.length > 0 ? fieldSymbols : symbols;
    }
    if (contextKind === "Directive") {
        const directiveSymbols = symbols.filter((symbol) => symbol.kind === "macro" || symbol.kind === "pragma" || symbol.kind === "include");
        return directiveSymbols.length > 0 ? directiveSymbols : symbols;
    }
    if (contextKind === "ValuePos") {
        const valueFirst = symbols.filter((symbol) => !isTypeLikeSymbol(symbol));
        return valueFirst.length > 0 ? valueFirst : symbols;
    }
    return symbols;
}
function findCallOpenParenCol(lineText, fromCol) {
    let index = Math.max(0, fromCol - 1);
    while (index < lineText.length) {
        const ch = lineText[index];
        const next = lineText[index + 1] || "";
        if (/\s/.test(ch)) {
            index += 1;
            continue;
        }
        if (ch === "/" && next === "/")
            return null;
        if (ch === "/" && next === "*") {
            const end = lineText.indexOf("*/", index + 2);
            if (end < 0)
                return null;
            index = end + 2;
            continue;
        }
        return ch === "(" ? index + 1 : null;
    }
    return null;
}
function findMatchingCloseParenCol(lineText, openCol) {
    let depth = 0;
    let inString = false;
    let quote = "";
    let escaped = false;
    let inLineComment = false;
    let inBlockComment = false;
    for (let index = Math.max(0, openCol - 1); index < lineText.length; index += 1) {
        const ch = lineText[index];
        const next = lineText[index + 1] || "";
        if (inLineComment)
            break;
        if (inBlockComment) {
            if (ch === "*" && next === "/") {
                inBlockComment = false;
                index += 1;
            }
            continue;
        }
        if (inString) {
            if (escaped) {
                escaped = false;
                continue;
            }
            if (ch === "\\") {
                escaped = true;
                continue;
            }
            if (ch === quote) {
                inString = false;
                quote = "";
            }
            continue;
        }
        if (ch === "/" && next === "/") {
            inLineComment = true;
            continue;
        }
        if (ch === "/" && next === "*") {
            inBlockComment = true;
            index += 1;
            continue;
        }
        if (ch === "\"" || ch === "'") {
            inString = true;
            quote = ch;
            escaped = false;
            continue;
        }
        if (ch === "(") {
            depth += 1;
            continue;
        }
        if (ch === ")") {
            depth = Math.max(0, depth - 1);
            if (depth === 0)
                return index + 1;
        }
    }
    return null;
}
function collectCallProbeCols(lineText, currentCol, wordEndCol) {
    const out = [];
    const push = (value) => {
        if (!value || value < 1)
            return;
        if (!out.includes(value))
            out.push(value);
    };
    const openCol = findCallOpenParenCol(lineText, wordEndCol + 1);
    const closeCol = openCol ? findMatchingCloseParenCol(lineText, openCol) : null;
    // Prefer a probe near call-close so overload ranking can see complete argument list.
    push(closeCol);
    push(openCol ? openCol + 1 : null);
    push(wordEndCol + 1);
    push(currentCol);
    return out;
}
function sortHoverFallbackCandidates(symbols, currentFileId, includeTargets, currentLine) {
    const rank = (symbol) => {
        const callablePenalty = isCallableSymbol(symbol) ? 0 : 1;
        const intrinsicPenalty = isBuiltinIntrinsicSymbol(symbol) ? 2 : (symbol.kind === "intrinsic" ? 1 : 0);
        const signaturePenalty = /\.\.\./.test(String(symbol.signature || "")) ? 1 : 0;
        const localityPenalty = symbol.fileId === "__builtin__"
            ? 3
            : symbol.fileId === currentFileId
                ? 0
                : includeTargets.has(symbol.fileId)
                    ? 1
                    : 2;
        const lineDistance = Math.abs((symbol.range?.start?.line || 1) - currentLine);
        return [
            callablePenalty,
            intrinsicPenalty,
            signaturePenalty,
            localityPenalty,
            lineDistance,
            symbol.symbolId,
        ];
    };
    return [...symbols].sort((a, b) => {
        const ar = rank(a);
        const br = rank(b);
        if (ar[0] !== br[0])
            return ar[0] - br[0];
        if (ar[1] !== br[1])
            return ar[1] - br[1];
        if (ar[2] !== br[2])
            return ar[2] - br[2];
        if (ar[3] !== br[3])
            return ar[3] - br[3];
        if (ar[4] !== br[4])
            return ar[4] - br[4];
        return ar[5].localeCompare(br[5]);
    });
}
function symbolMarkdown(store, symbol) {
    const lines = [];
    if (isCallableSymbol(symbol)) {
        lines.push(`\`\`\`hlsl\n${symbol.signature || `${symbol.detail || "void"} ${symbol.name}()`}\n\`\`\``);
    }
    else if (symbol.kind === "macro") {
        lines.push(`\`\`\`hlsl\n#define ${symbol.name}\n\`\`\``);
    }
    else if (symbol.kind === "include") {
        lines.push(`\`#include "${symbol.name}"\``);
    }
    else {
        const detail = symbol.detail ? `${symbol.detail} ` : "";
        lines.push(`\`\`\`hlsl\n${detail}${symbol.name}\n\`\`\``);
    }
    if (symbol.hover) {
        lines.push(symbol.hover);
    }
    else {
        const fileLanguage = resolveSymbolFileLanguage(store, symbol);
        lines.push(`kind: \`${symbol.kind}\` · file: \`${symbol.fileId}\` · language: \`${fileLanguage}\``);
    }
    if (symbol.branchState && symbol.branchState !== "active") {
        lines.push(`branch: \`${symbol.branchState}\``);
    }
    return lines;
}
async function resolveHover(store, fileId, position, control) {
    control?.throwIfCanceled("hover:start");
    const engine = await (0, query_engine_1.createQueryEngine)(store, fileId, control);
    if (!engine)
        return null;
    await control?.yieldCheckpoint("hover:engine-ready");
    const context = engine.getContext(position);
    if (context.kind === "Comment")
        return null;
    const wordInfo = engine.getWord(position);
    if (!wordInfo)
        return null;
    await control?.yieldCheckpoint("hover:context-ready");
    const callProbeCols = collectCallProbeCols(context.lineText, position.col, wordInfo.endCol);
    let call = null;
    for (const probeCol of callProbeCols) {
        const candidate = engine.resolveCall({ line: position.line, col: probeCol });
        if (!candidate || candidate.call.name !== wordInfo.word)
            continue;
        call = candidate;
        break;
    }
    const callCandidates = call && call.call.name === wordInfo.word
        ? call.ranked.filter(isCallableSymbol)
        : [];
    await control?.yieldCheckpoint("hover:candidates-ready");
    const resolvedCandidates = callCandidates.length > 0
        ? callCandidates
        : sortHoverFallbackCandidates(filterHoverCandidates(engine.resolveIdentifierCandidates(position, wordInfo.word), context.kind), fileId, engine.includeTargets, position.line);
    control?.throwIfCanceled("hover:finalize");
    const symbol = resolvedCandidates[0];
    if (!symbol)
        return null;
    return {
        range: (0, shared_1.makeRange)(position.line, wordInfo.startCol, position.line, wordInfo.endCol),
        markdown: symbolMarkdown(store, symbol),
    };
}
