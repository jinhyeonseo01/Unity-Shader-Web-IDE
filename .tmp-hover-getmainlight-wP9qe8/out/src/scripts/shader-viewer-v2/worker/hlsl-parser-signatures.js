"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.parseFunctionParams = parseFunctionParams;
exports.parseFunction = parseFunction;
const signature_utils_1 = require("./semantic/signature-utils");
const hlsl_parser_shared_1 = require("./hlsl-parser-shared");
function isIdentifierBoundary(text, start, length) {
    const left = text[start - 1] || "";
    const right = text[start + length] || "";
    const isWord = (ch) => /[A-Za-z0-9_]/.test(ch);
    return !isWord(left) && !isWord(right);
}
function findIdentifierInSignature(lines, startLine, endLine, identifier, cursorLine, cursorCol) {
    for (let lineNo = Math.max(startLine, cursorLine); lineNo <= endLine; lineNo += 1) {
        const text = (0, hlsl_parser_shared_1.stripLineComment)(lines[lineNo - 1] || "");
        let searchStart = lineNo === cursorLine ? Math.max(0, cursorCol - 1) : 0;
        while (searchStart < text.length) {
            const found = text.indexOf(identifier, searchStart);
            if (found < 0)
                break;
            if (isIdentifierBoundary(text, found, identifier.length)) {
                return { line: lineNo, col: found + 1 };
            }
            searchStart = found + identifier.length;
        }
    }
    return null;
}
function parseFunctionParams(lines, fn) {
    const out = [];
    let cursorLine = fn.nameLine;
    let cursorCol = fn.nameCol + fn.name.length;
    for (const segment of (0, signature_utils_1.splitTopLevelCommaSegments)(fn.params)) {
        let raw = segment.text.trim();
        if (!raw || raw === "void")
            continue;
        raw = raw
            .replace(/^\s*(?:\[[^\]]+\]\s*)+/g, "")
            .replace(/\s*=\s*.+$/, "")
            .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/, "")
            .trim();
        if (!raw || raw === "void")
            continue;
        const nameMatch = /([A-Za-z_][A-Za-z0-9_]*)\s*(?:\[[^\]]*\]\s*)?$/.exec(raw);
        if (!nameMatch)
            continue;
        const paramName = nameMatch[1];
        const typeName = raw.slice(0, nameMatch.index).trim();
        if (!typeName)
            continue;
        const found = findIdentifierInSignature(lines, fn.nameLine, fn.signatureEndLine, paramName, cursorLine, cursorCol);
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
function parseFunction(lines, startLine, endLine) {
    const raw = lines[startLine - 1] || "";
    const cleaned = (0, hlsl_parser_shared_1.stripLineComment)(raw);
    const firstParen = cleaned.indexOf("(");
    if (firstParen < 0)
        return null;
    const left = cleaned.slice(0, firstParen).trim();
    if (!left || /[=.]/.test(left))
        return null;
    const tokens = left.split(/\s+/).filter(Boolean);
    if (tokens.length < 2)
        return null;
    const name = tokens[tokens.length - 1];
    if (!/^[A-Za-z_][A-Za-z0-9_]*$/.test(name))
        return null;
    if (/^(if|for|while|switch|case|return|catch|foreach)$/.test(name))
        return null;
    const signatureLines = [];
    let depth = 0;
    let signatureEndLine = startLine;
    for (let lineNo = startLine; lineNo <= endLine; lineNo += 1) {
        const line = (0, hlsl_parser_shared_1.stripLineComment)(lines[lineNo - 1] || "");
        signatureLines.push(line);
        depth += (line.match(/\(/g) || []).length;
        depth -= (line.match(/\)/g) || []).length;
        signatureEndLine = lineNo;
        if (depth <= 0)
            break;
    }
    if (depth > 0)
        return null;
    const tail = (0, hlsl_parser_shared_1.stripLineComment)(lines[signatureEndLine - 1] || "");
    const closeIdx = tail.lastIndexOf(")");
    const afterClose = closeIdx >= 0 ? tail.slice(closeIdx + 1) : "";
    if (afterClose.includes(";") && !afterClose.includes("{"))
        return null;
    let hasBrace = afterClose.includes("{");
    if (!hasBrace) {
        for (let lineNo = signatureEndLine + 1; lineNo <= endLine; lineNo += 1) {
            const next = (0, hlsl_parser_shared_1.stripLineComment)(lines[lineNo - 1] || "").trim();
            if (!next)
                continue;
            if (next.startsWith("{"))
                hasBrace = true;
            break;
        }
    }
    if (!hasBrace)
        return null;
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
