"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseShaderLabScopeRouter = parseShaderLabScopeRouter;
function makeRange(startLine, startCol, endLine, endCol) {
    return {
        start: { line: startLine, col: startCol },
        end: { line: endLine, col: endCol },
    };
}
function trimLineComment(line) {
    const idx = line.indexOf("//");
    return idx >= 0 ? line.slice(0, idx) : line;
}
function findBlockEnd(lines, startLine) {
    let depth = 0;
    let started = false;
    for (let lineNo = startLine; lineNo <= lines.length; lineNo += 1) {
        const line = trimLineComment(lines[lineNo - 1] || "");
        for (const ch of line) {
            if (ch === "{") {
                depth += 1;
                started = true;
            }
            else if (ch === "}") {
                depth -= 1;
                if (started && depth <= 0) {
                    return lineNo;
                }
            }
        }
    }
    return startLine;
}
function toId(prefix, fileId, line, col) {
    return `symv2:${prefix}:${fileId}:${line}:${col}`;
}
function extractShaderPropertyName(line) {
    // Accept common ShaderLab property forms:
    // [MainTexture] _BaseMap("Base Map", 2D) = "white" {}
    // _Cutoff("Alpha Cutoff", Range(0, 1)) = 0.5
    const match = /^\s*(?:\[[^\]\r\n]*\]\s*)*([A-Za-z_][A-Za-z0-9_]*)\s*\(/.exec(line);
    if (!match)
        return null;
    const name = match[1];
    const start = line.indexOf(name);
    if (start < 0)
        return null;
    return {
        name,
        startCol: start + 1,
        endCol: start + name.length + 1,
    };
}
function collectPropertySymbols(fileId, lines, startLine, endLine, scopeId, containerSymbolId) {
    const symbols = [];
    for (let lineNo = Math.max(1, startLine + 1); lineNo <= Math.max(startLine + 1, endLine - 1); lineNo += 1) {
        const lineRaw = lines[lineNo - 1] || "";
        const line = trimLineComment(lineRaw);
        if (!line.trim() || /^\s*[{}]\s*$/.test(line))
            continue;
        const property = extractShaderPropertyName(line);
        if (!property)
            continue;
        symbols.push({
            symbolId: toId("property", fileId, lineNo, property.startCol),
            fileId,
            kind: "variable",
            name: property.name,
            range: makeRange(lineNo, property.startCol, lineNo, property.endCol),
            detail: "ShaderLab property",
            scopeId,
            containerSymbolId,
            overloadGroupId: null,
            signatureHash: null,
            stageMask: ["any"],
            sourceKind: "user",
            typeRefId: null,
        });
    }
    return symbols;
}
function parseShaderLabScopeRouter(fileId, source) {
    const lines = source.replace(/\r\n/g, "\n").split("\n");
    const blockMap = [];
    const sourceMap = [];
    const shaderlabSymbols = [];
    const shaderlabOutline = [];
    const localScopes = [
        {
            scopeId: `scope:file:${fileId}`,
            fileId,
            startLine: 1,
            endLine: Math.max(1, lines.length),
            kind: "file",
            parentScopeId: null,
        },
    ];
    let activeProgramBlock = null;
    for (let lineNo = 1; lineNo <= lines.length; lineNo += 1) {
        const lineRaw = lines[lineNo - 1] || "";
        const line = trimLineComment(lineRaw);
        const upper = line.trim().toUpperCase();
        if (!activeProgramBlock) {
            const startMatch = /^(HLSLPROGRAM|HLSLINCLUDE|CGPROGRAM|CGINCLUDE)\b/i.exec(upper);
            if (startMatch) {
                const keyword = startMatch[1].toUpperCase();
                const endKeyword = keyword.startsWith("CG") ? "ENDCG" : "ENDHLSL";
                activeProgramBlock = {
                    blockId: `block:${fileId}:${lineNo}`,
                    startKeyword: keyword,
                    startLine: lineNo,
                    contentStartLine: lineNo + 1,
                    endKeyword,
                };
            }
        }
        else {
            if (upper.startsWith(activeProgramBlock.endKeyword)) {
                blockMap.push({
                    blockId: activeProgramBlock.blockId,
                    kind: "embedded-hlsl",
                    hostStartLine: activeProgramBlock.startLine,
                    hostEndLine: lineNo,
                    contentStartLine: activeProgramBlock.contentStartLine,
                    contentEndLine: Math.max(activeProgramBlock.contentStartLine, lineNo - 1),
                    startKeyword: activeProgramBlock.startKeyword,
                    endKeyword: activeProgramBlock.endKeyword,
                });
                sourceMap.push({
                    blockId: activeProgramBlock.blockId,
                    embeddedStartLine: activeProgramBlock.contentStartLine,
                    hostStartLine: activeProgramBlock.contentStartLine,
                });
                activeProgramBlock = null;
            }
        }
        const scopeCandidates = [
            { kind: "subshader", regex: /^\s*SubShader\b/i },
            { kind: "pass", regex: /^\s*Pass\b/i },
            { kind: "properties", regex: /^\s*Properties\b/i },
        ];
        for (const candidate of scopeCandidates) {
            if (!candidate.regex.test(line))
                continue;
            const firstNonWhitespace = line.search(/\S|$/) + 1;
            const endLine = findBlockEnd(lines, lineNo);
            const symbolId = toId(candidate.kind, fileId, lineNo, firstNonWhitespace);
            const symbol = {
                symbolId,
                fileId,
                kind: candidate.kind,
                name: `${candidate.kind} ${lineNo}`,
                range: makeRange(lineNo, firstNonWhitespace, endLine, (lines[endLine - 1] || "").length + 1),
                detail: "ShaderLab scope",
                scopeId: `scope:${candidate.kind}:${fileId}:${lineNo}`,
                containerSymbolId: null,
                overloadGroupId: null,
                signatureHash: null,
                stageMask: ["any"],
                sourceKind: "user",
            };
            shaderlabSymbols.push(symbol);
            shaderlabOutline.push({
                symbolId: symbol.symbolId,
                kind: symbol.kind,
                name: symbol.name,
                range: symbol.range,
            });
            if (candidate.kind === "properties") {
                shaderlabSymbols.push(...collectPropertySymbols(fileId, lines, lineNo, endLine, symbol.scopeId || "", symbolId));
            }
            localScopes.push({
                scopeId: symbol.scopeId || `scope:${candidate.kind}:${fileId}:${lineNo}`,
                fileId,
                parentScopeId: "scope:file:" + fileId,
                startLine: lineNo,
                endLine,
                kind: "block",
            });
        }
    }
    if (activeProgramBlock) {
        blockMap.push({
            blockId: activeProgramBlock.blockId,
            kind: "embedded-hlsl",
            hostStartLine: activeProgramBlock.startLine,
            hostEndLine: lines.length,
            contentStartLine: activeProgramBlock.contentStartLine,
            contentEndLine: lines.length,
            startKeyword: activeProgramBlock.startKeyword,
            endKeyword: activeProgramBlock.endKeyword,
        });
        sourceMap.push({
            blockId: activeProgramBlock.blockId,
            embeddedStartLine: activeProgramBlock.contentStartLine,
            hostStartLine: activeProgramBlock.contentStartLine,
        });
    }
    return {
        blockMap,
        sourceMap,
        shaderlabSymbols,
        shaderlabOutline,
        localScopes,
    };
}
