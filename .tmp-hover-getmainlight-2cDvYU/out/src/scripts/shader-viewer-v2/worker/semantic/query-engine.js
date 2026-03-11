"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.createQueryEngineSync = createQueryEngineSync;
exports.createQueryEngine = createQueryEngine;
const shared_1 = require("../providers/shared");
const context_router_1 = require("../router/context-router");
const overload_resolver_1 = require("./overload-resolver");
const signature_utils_1 = require("./signature-utils");
const type_resolver_1 = require("../resolver/type-resolver");
const type_system_1 = require("./type-system");
const include_graph_utils_1 = require("../include-graph-utils");
const symbol_visibility_1 = require("./symbol-visibility");
const request_context_1 = require("./request-context");
function includeLocationAtCursor(line, col) {
    const match = /^\s*#\s*include(?:_with_pragmas)?\s+(?:"([^"]*)"|<([^>]*)>)/.exec(line);
    if (!match)
        return null;
    const isQuoted = typeof match[1] === "string";
    const literal = String(isQuoted ? match[1] : (match[2] || "")).trim();
    const openChar = isQuoted ? "\"" : "<";
    const closeChar = isQuoted ? "\"" : ">";
    const openIndex = line.indexOf(openChar, match.index);
    const closeIndex = line.indexOf(closeChar, openIndex + 1);
    if (openIndex < 0 || closeIndex < 0 || closeIndex < openIndex)
        return null;
    const start = openIndex + 1;
    const end = closeIndex + 1;
    if (col < start || col > end)
        return null;
    return { literal: literal.trim().replace(/\\/g, "/") };
}
function normalizePathLike(value) {
    return String(value || "").trim().replace(/\\/g, "/");
}
function pathBaseName(path) {
    const normalized = normalizePathLike(path);
    if (!normalized)
        return "";
    const chunks = normalized.split("/");
    return String(chunks[chunks.length - 1] || "").trim();
}
function joinAndNormalizeRelativePath(basePath, relativePath) {
    const combined = normalizePathLike(`${basePath}/${relativePath}`);
    if (!combined)
        return "";
    const rawSegments = combined.split("/");
    const out = [];
    for (const segmentRaw of rawSegments) {
        const segment = String(segmentRaw || "").trim();
        if (!segment || segment === ".")
            continue;
        if (segment === "..") {
            if (out.length > 0 && out[out.length - 1] !== "..") {
                out.pop();
            }
            continue;
        }
        out.push(segment);
    }
    return out.join("/");
}
function resolveRelativeIncludeCandidate(sourceFileId, literal) {
    const normalizedLiteral = (0, include_graph_utils_1.normalizeIncludeLiteral)(literal);
    if (!normalizedLiteral)
        return null;
    if (/^[A-Za-z][A-Za-z0-9+.-]*:/.test(normalizedLiteral))
        return null;
    if (normalizedLiteral.startsWith("<"))
        return null;
    const isVirtual = sourceFileId.startsWith("virtual:");
    const sourcePath = isVirtual ? sourceFileId.slice("virtual:".length) : sourceFileId;
    const normalizedSourcePath = normalizePathLike(sourcePath);
    const slash = normalizedSourcePath.lastIndexOf("/");
    if (slash <= 0)
        return null;
    const parent = normalizedSourcePath.slice(0, slash);
    const joined = joinAndNormalizeRelativePath(parent, normalizedLiteral);
    if (!joined)
        return null;
    return isVirtual ? `virtual:${joined}` : joined;
}
function scoreIncludeCandidate(candidateFileId, literal, sourceFileId) {
    const candidate = normalizePathLike(candidateFileId);
    const normalizedLiteral = normalizePathLike(literal);
    const source = normalizePathLike(sourceFileId);
    const literalBase = pathBaseName(normalizedLiteral);
    const candidateBase = pathBaseName(candidate);
    const sourceRoot = String(source.split("/")[0] || "");
    const candidateRoot = String(candidate.split("/")[0] || "");
    let score = 0;
    if (candidate === normalizedLiteral)
        score += 420;
    else if (normalizedLiteral && candidate.endsWith(`/${normalizedLiteral}`))
        score += 300;
    else if (candidate && normalizedLiteral.endsWith(`/${candidate}`))
        score += 240;
    if (literalBase && candidateBase && literalBase === candidateBase)
        score += 120;
    if (sourceRoot && candidateRoot && sourceRoot === candidateRoot)
        score += 32;
    if (candidate.includes("/ShaderLibrary/"))
        score += 10;
    return score;
}
function dedupeBySignature(symbols) {
    const out = [];
    const seen = new Set();
    for (const symbol of symbols) {
        if (symbol.kind !== "function" && symbol.kind !== "intrinsic")
            continue;
        const key = `${symbol.name}::${String(symbol.signature || "").trim()}`;
        if (seen.has(key))
            continue;
        seen.add(key);
        out.push(symbol);
    }
    return out;
}
function findCallContextFromLeft(left) {
    const frames = [];
    let inString = false;
    let stringQuote = "";
    let escaped = false;
    let inLineComment = false;
    let inBlockComment = false;
    for (let i = 0; i < left.length; i += 1) {
        const ch = left[i];
        const next = left[i + 1] || "";
        if (inLineComment) {
            if (ch === "\n")
                inLineComment = false;
            continue;
        }
        if (inBlockComment) {
            if (ch === "*" && next === "/") {
                inBlockComment = false;
                i += 1;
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
            if (ch === stringQuote) {
                inString = false;
                stringQuote = "";
            }
            continue;
        }
        if (ch === "/" && next === "/") {
            inLineComment = true;
            i += 1;
            continue;
        }
        if (ch === "/" && next === "*") {
            inBlockComment = true;
            i += 1;
            continue;
        }
        if (ch === "\"" || ch === "'") {
            inString = true;
            stringQuote = ch;
            escaped = false;
            continue;
        }
        if (ch === "(") {
            if (frames.length > 0) {
                frames[frames.length - 1].hasAnyArgToken = true;
            }
            const before = left.slice(0, i).trimEnd();
            const nameMatch = /([A-Za-z_][A-Za-z0-9_]*)$/.exec(before);
            frames.push({
                name: nameMatch ? nameMatch[1] : null,
                commaCount: 0,
                hasAnyArgToken: false,
            });
            continue;
        }
        if (ch === ")") {
            if (frames.length > 0)
                frames.pop();
            continue;
        }
        if (frames.length === 0)
            continue;
        const active = frames[frames.length - 1];
        if (ch === ",") {
            active.commaCount += 1;
            continue;
        }
        if (!/\s/.test(ch)) {
            active.hasAnyArgToken = true;
        }
    }
    for (let i = frames.length - 1; i >= 0; i -= 1) {
        const frame = frames[i];
        if (!frame.name)
            continue;
        const argIndex = frame.commaCount;
        const argCount = frame.hasAnyArgToken ? frame.commaCount + 1 : 0;
        if (!frame.hasAnyArgToken && frame.commaCount === 0) {
            return { name: frame.name, argIndex: 0, argCount: 0 };
        }
        return { name: frame.name, argIndex: Math.max(0, argIndex), argCount: Math.max(0, argCount) };
    }
    return null;
}
function findCallContext(line, col) {
    return findCallContextFromLeft(line.slice(0, Math.max(0, col - 1)));
}
function collectCallLeftWindow(lines, line, col, lookbackLines = 2) {
    if (line < 1 || line > lines.length)
        return "";
    const startLine = Math.max(1, line - Math.max(0, lookbackLines));
    const parts = [];
    for (let lineNo = startLine; lineNo < line; lineNo += 1) {
        parts.push(lines[lineNo - 1] || "");
    }
    parts.push((lines[line - 1] || "").slice(0, Math.max(0, col - 1)));
    return parts.join("\n");
}
function findSameLineCallOpenCol(lineText, fromCol) {
    let i = Math.max(0, fromCol - 1);
    while (i < lineText.length) {
        const ch = lineText[i];
        const next = lineText[i + 1] || "";
        if (/\s/.test(ch)) {
            i += 1;
            continue;
        }
        if (ch === "/" && next === "/") {
            return null;
        }
        if (ch === "/" && next === "*") {
            const end = lineText.indexOf("*/", i + 2);
            if (end < 0)
                return null;
            i = end + 2;
            continue;
        }
        return ch === "(" ? i + 1 : null;
    }
    return null;
}
function scoreOverloadCandidate(symbol, currentFileId, position, argCount, argTypes, scopeChain, includeTargets) {
    const paramCount = (0, signature_utils_1.parseParamCountFromSignature)(symbol.signature);
    const countPenalty = argCount === null || paramCount === null
        ? 0
        : (paramCount === argCount ? 0 : 100 + Math.abs(paramCount - argCount) * 10);
    let typePenalty = 0;
    if (argCount !== null && argTypes && argTypes.length > 0) {
        const signature = String(symbol.signature || "");
        const open = signature.indexOf("(");
        const close = signature.lastIndexOf(")");
        const params = open >= 0 && close > open ? signature.slice(open + 1, close) : "";
        const paramTypes = (0, signature_utils_1.splitTopLevelCommaSegments)(params)
            .map((segment) => segment.text.trim())
            .filter(Boolean)
            .map((segment) => segment.split(/\s+/).filter(Boolean)[0] || null);
        if (paramTypes.length !== argTypes.length) {
            typePenalty = 36;
        }
        else {
            for (let i = 0; i < argTypes.length; i += 1) {
                typePenalty += (0, type_system_1.typeDistance)(paramTypes[i], argTypes[i]);
            }
        }
    }
    const scopeDistance = scopeChain.includes(String(symbol.scopeId || ""))
        ? scopeChain.indexOf(String(symbol.scopeId || ""))
        : Number.MAX_SAFE_INTEGER;
    const locality = symbol.fileId === "__builtin__"
        ? 3
        : symbol.fileId === currentFileId
            ? 0
            : includeTargets.has(symbol.fileId)
                ? 1
                : 2;
    const lineDistance = Math.abs(symbol.range.start.line - position.line);
    return [countPenalty, typePenalty, scopeDistance, locality, lineDistance, symbol.symbolId];
}
function compareTuple(a, b) {
    if (a[0] !== b[0])
        return a[0] - b[0];
    if (a[1] !== b[1])
        return a[1] - b[1];
    if (a[2] !== b[2])
        return a[2] - b[2];
    if (a[3] !== b[3])
        return a[3] - b[3];
    if (a[4] !== b[4])
        return a[4] - b[4];
    return a[5].localeCompare(b[5]);
}
function buildQueryEngine(store, fileId, requestContext) {
    const { doc, includeTargets, includeLookup, identifierResolverContext, knownFileIds, knownFiles, } = requestContext;
    const resolveIncludeTarget = (position, literal) => {
        const normalizedLiteral = (0, include_graph_utils_1.normalizeIncludeLiteral)(literal);
        const lookupTarget = (0, include_graph_utils_1.resolveIncludeTargetFromLookup)(includeLookup, position, normalizedLiteral);
        if (lookupTarget && knownFileIds.has(lookupTarget))
            return lookupTarget;
        const candidates = new Set();
        const push = (candidate) => {
            if (!candidate)
                return;
            if (knownFileIds.has(candidate))
                candidates.add(candidate);
        };
        push(normalizedLiteral);
        push(resolveRelativeIncludeCandidate(fileId, normalizedLiteral));
        if (normalizedLiteral) {
            const literalBase = pathBaseName(normalizedLiteral);
            for (const known of knownFiles) {
                const normalizedKnown = normalizePathLike(known);
                if (!normalizedKnown)
                    continue;
                const matches = normalizedKnown === normalizedLiteral
                    || normalizedKnown.endsWith(`/${normalizedLiteral}`)
                    || normalizedLiteral.endsWith(`/${normalizedKnown}`)
                    || (!!literalBase && pathBaseName(normalizedKnown) === literalBase);
                if (!matches)
                    continue;
                candidates.add(known);
            }
        }
        if (candidates.size === 0)
            return null;
        return [...candidates].sort((a, b) => {
            const scoreDiff = scoreIncludeCandidate(b, normalizedLiteral, fileId)
                - scoreIncludeCandidate(a, normalizedLiteral, fileId);
            if (scoreDiff !== 0)
                return scoreDiff;
            return a.localeCompare(b);
        })[0] || null;
    };
    const rankOverloads = (candidates, position, argCount, argTypes) => {
        const scopeChain = (0, request_context_1.getRequestScopeChain)(requestContext, position.line);
        return [...candidates].sort((a, b) => compareTuple(scoreOverloadCandidate(a, fileId, position, argCount, argTypes, scopeChain, includeTargets), scoreOverloadCandidate(b, fileId, position, argCount, argTypes, scopeChain, includeTargets)));
    };
    const resolveCall = (position) => {
        const context = (0, context_router_1.routeQueryContext)(doc, position);
        if (context.kind === "Comment")
            return null;
        let resolvedCall = findCallContext(context.lineText, position.col)
            || findCallContext(context.lineText, position.col + 1);
        if (!resolvedCall) {
            const openCol = findSameLineCallOpenCol(context.lineText, position.col);
            if (openCol) {
                resolvedCall = findCallContext(context.lineText, openCol + 1);
            }
        }
        if (!resolvedCall) {
            const right = context.lineText.slice(Math.max(0, position.col - 1));
            const nextLine = doc.lines[position.line] || "";
            const nextLineOpen = /^(\s*)\(/.exec(nextLine);
            if (/^\s*$/.test(right) && nextLineOpen && position.line < doc.lines.length) {
                const nextCol = nextLineOpen[1].length + 2;
                resolvedCall = findCallContextFromLeft(collectCallLeftWindow(doc.lines, position.line + 1, nextCol, 3));
            }
        }
        if (!resolvedCall) {
            resolvedCall = findCallContextFromLeft(collectCallLeftWindow(doc.lines, position.line, position.col + 1, 3));
        }
        if (!resolvedCall)
            return null;
        const local = doc.symbols.filter((symbol) => symbol.kind === "function" && symbol.name === resolvedCall.name);
        const project = store.getProjectSymbolsByName(resolvedCall.name)
            .filter((symbol) => ((symbol.kind === "function" || symbol.kind === "intrinsic")
            // Intrinsics stay globally visible even when they are not in include reachability.
            && (0, symbol_visibility_1.isSymbolVisibleInIncludeTargets)(symbol, includeTargets)
            && (0, symbol_visibility_1.isSymbolActive)(symbol)));
        const candidates = dedupeBySignature([...local.filter(symbol_visibility_1.isSymbolActive), ...project]);
        const scopeChain = (0, request_context_1.getRequestScopeChain)(requestContext, position.line);
        const argTypes = (0, overload_resolver_1.inferCallArgTypes)(context.lineText, position.col, doc.symbols, position.line, scopeChain, {
            store,
            doc,
            typeSet: requestContext.knownTypeSet,
        });
        const ranked = rankOverloads(candidates, position, resolvedCall.argCount, argTypes);
        return {
            call: {
                ...resolvedCall,
                lineText: context.lineText,
            },
            argTypes,
            candidates,
            ranked,
            best: ranked[0] || null,
        };
    };
    const resolveIdentifierCandidates = (position, explicitName) => {
        const context = (0, context_router_1.routeQueryContext)(doc, position);
        if (context.kind === "Comment")
            return [];
        const includeLiteral = includeLocationAtCursor(context.lineText, position.col);
        const includeTarget = resolveIncludeTarget(position, includeLiteral?.literal || context.includeLiteral);
        if (includeTarget) {
            return [{
                    symbolId: `sym:include-target:${includeTarget}`,
                    symbolKey: `include-target:${includeTarget}`,
                    fileId: includeTarget,
                    kind: "include",
                    name: includeTarget,
                    range: {
                        start: { line: 1, col: 1 },
                        end: { line: 1, col: 2 },
                    },
                    detail: "include target",
                    sourceKind: "generated",
                }];
        }
        const wordInfo = explicitName
            ? { word: explicitName, startCol: position.col, endCol: position.col + explicitName.length }
            : (0, shared_1.getWordAtPosition)(doc, position.line, position.col);
        if (!wordInfo)
            return [];
        const word = wordInfo.word;
        if (context.kind === "MemberAccess" && context.memberExpression) {
            return (() => {
                const resolved = (0, type_resolver_1.resolveMemberChain)(requestContext, context.memberExpression, position.line);
                if (!resolved.ok)
                    return [];
                return (0, type_resolver_1.collectStructFieldSymbols)(requestContext, resolved.structTypeRefId || resolved.typeRefId || null)
                    .filter((symbol) => symbol.name === word);
            })();
        }
        const binding = (0, type_resolver_1.resolveIdentifierBinding)(requestContext, word, position.line, identifierResolverContext).binding;
        const merged = [
            ...doc.symbols.filter((symbol) => symbol.name === word && (0, symbol_visibility_1.isSymbolActive)(symbol)),
            ...store.getProjectSymbolsByName(word)
                .filter((symbol) => (0, symbol_visibility_1.isSymbolVisibleInIncludeTargets)(symbol, includeTargets) && (0, symbol_visibility_1.isSymbolActive)(symbol)),
        ];
        if (binding?.symbolId) {
            const preferred = store.getProjectSymbolById(binding.symbolId) || doc.symbols.find((item) => item.symbolId === binding.symbolId) || null;
            if (preferred) {
                merged.unshift(preferred);
            }
        }
        const callResolution = resolveCall(position);
        if (callResolution && callResolution.call.name === word) {
            const callable = merged.filter((symbol) => symbol.kind === "function" || symbol.kind === "intrinsic");
            if (callable.length > 0) {
                return rankOverloads(callable, position, callResolution.call.argCount, callResolution.argTypes);
            }
        }
        const seen = new Set();
        const out = [];
        for (const symbol of merged) {
            if (seen.has(symbol.symbolId))
                continue;
            seen.add(symbol.symbolId);
            out.push(symbol);
        }
        return out;
    };
    const resolveMemberCandidates = (position, memberExpression, memberName) => {
        const resolved = (0, type_resolver_1.resolveMemberChain)(requestContext, memberExpression, position.line);
        if (!resolved.ok)
            return [];
        return (0, type_resolver_1.collectStructFieldSymbols)(requestContext, resolved.structTypeRefId || resolved.typeRefId || null)
            .filter((symbol) => symbol.name === memberName && symbol.branchState !== "inactive");
    };
    const toLocations = (symbols, position) => {
        return symbols.map((symbol) => {
            let score = 0;
            if (symbol.fileId === fileId)
                score += 1500;
            else if (includeTargets.has(symbol.fileId))
                score += 1000;
            else
                score += 600;
            if (symbol.fileId === fileId) {
                score += Math.max(0, 600 - Math.abs(symbol.range.start.line - position.line));
            }
            return (0, shared_1.locationFromSymbol)(symbol, score, "query-engine");
        });
    };
    return {
        store,
        fileId,
        doc,
        includeTargets,
        requestContext,
        getWord(position) {
            return (0, shared_1.getWordAtPosition)(doc, position.line, position.col);
        },
        getContext(position) {
            return (0, context_router_1.routeQueryContext)(doc, position);
        },
        resolveIncludeTarget,
        resolveIdentifierCandidates,
        resolveCall,
        resolveMemberCandidates,
        rankOverloads,
        toLocations,
        lineBranchState(line) {
            const lineState = doc.preprocess.lineStates.get(line);
            if (lineState)
                return lineState.branchState;
            if (doc.preprocess.activeLines.has(line))
                return "active";
            if (doc.preprocess.inactiveLines.has(line))
                return "inactive";
            return "unknown";
        },
    };
}
function createQueryEngineSync(store, fileId) {
    const requestContext = (0, request_context_1.createIntelliSenseRequestContext)(store, fileId);
    if (!requestContext)
        return null;
    return buildQueryEngine(store, fileId, requestContext);
}
async function createQueryEngine(store, fileId, control) {
    control?.throwIfCanceled("query-engine:start");
    const requestContext = (0, request_context_1.createIntelliSenseRequestContext)(store, fileId);
    if (!requestContext)
        return null;
    await control?.yieldCheckpoint("query-engine:prepared");
    control?.throwIfCanceled("query-engine:build");
    return buildQueryEngine(store, fileId, requestContext);
}
