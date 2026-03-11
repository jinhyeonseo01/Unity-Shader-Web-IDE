"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.findNamePosition = findNamePosition;
exports.parseVariableDeclarationAtLine = parseVariableDeclarationAtLine;
exports.parseDefineDirectiveAtLine = parseDefineDirectiveAtLine;
exports.parseStructHeaderAtLine = parseStructHeaderAtLine;
exports.parseTypedefStructAliasFromRange = parseTypedefStructAliasFromRange;
exports.collectStructLikeFieldsFromLine = collectStructLikeFieldsFromLine;
const signature_utils_1 = require("./semantic/signature-utils");
const hlsl_parser_shared_1 = require("./hlsl-parser-shared");
function collectStatement(lines, startLine, endLine) {
    let statement = "";
    let paren = 0;
    let bracket = 0;
    let brace = 0;
    for (let lineNo = startLine; lineNo <= endLine; lineNo += 1) {
        const text = (0, hlsl_parser_shared_1.stripLineComment)(lines[lineNo - 1] || "");
        for (let idx = 0; idx < text.length; idx += 1) {
            const ch = text[idx];
            if (ch === "(")
                paren += 1;
            else if (ch === ")")
                paren = Math.max(0, paren - 1);
            else if (ch === "[")
                bracket += 1;
            else if (ch === "]")
                bracket = Math.max(0, bracket - 1);
            else if (ch === "{")
                brace += 1;
            else if (ch === "}")
                brace = Math.max(0, brace - 1);
            statement += ch;
            if (ch === ";" && paren === 0 && bracket === 0 && brace === 0) {
                return { statement, endLine: lineNo };
            }
        }
        statement += "\n";
    }
    return null;
}
function findNamePosition(lines, startLine, endLine, name) {
    const regex = new RegExp(`\\b${(0, hlsl_parser_shared_1.escapeRegExp)(name)}\\b`);
    for (let lineNo = startLine; lineNo <= endLine; lineNo += 1) {
        const text = (0, hlsl_parser_shared_1.stripLineComment)(lines[lineNo - 1] || "");
        const match = regex.exec(text);
        if (!match)
            continue;
        return { line: lineNo, col: match.index + 1 };
    }
    return { line: startLine, col: 1 };
}
function parseVariableDeclarationAtLine(lines, startLine, endLine) {
    const headLine = (0, hlsl_parser_shared_1.stripLineComment)(lines[startLine - 1] || "");
    const headTrimmed = headLine.trim();
    if (!headTrimmed)
        return null;
    if (/^#/.test(headTrimmed))
        return null;
    if (/^\[/.test(headTrimmed))
        return null;
    if (/^(if|for|while|switch|case|else|return|break|continue|discard|do)\b/i.test(headTrimmed))
        return null;
    if (/^(struct|cbuffer|typedef|namespace)\b/i.test(headTrimmed))
        return null;
    const statementResult = collectStatement(lines, startLine, endLine);
    if (!statementResult)
        return null;
    const statement = statementResult.statement.trim();
    if (!statement.endsWith(";"))
        return null;
    const noSemicolon = statement.slice(0, -1).trim();
    if (!noSemicolon)
        return null;
    const declaratorSegments = (0, signature_utils_1.splitTopLevelCommaSegments)(noSemicolon)
        .map((segment) => segment.text.trim())
        .filter(Boolean);
    if (declaratorSegments.length === 0)
        return null;
    const firstSegment = declaratorSegments[0]
        .replace(/\s*=\s*.+$/, "")
        .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/i, "")
        .trim();
    if (!firstSegment || /[()]/.test(firstSegment))
        return null;
    const declMatch = /^\s*(.+?)\s+([A-Za-z_][A-Za-z0-9_]*)\s*(?:\[[^\]]*\])?\s*$/.exec(firstSegment);
    if (!declMatch)
        return null;
    const typeName = declMatch[1].trim();
    if (!typeName)
        return null;
    if (/^(if|for|while|switch|case|else|return|break|continue|discard|do)$/i.test(typeName))
        return null;
    const names = declaratorSegments
        .map((segment, index) => {
        if (index === 0)
            return declMatch[2] || "";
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
    if (names.length === 0)
        return null;
    return {
        typeName,
        names,
        endLine: statementResult.endLine,
    };
}
function parseDefineDirectiveAtLine(lines, startLine, endLine) {
    const first = (0, hlsl_parser_shared_1.stripLineComment)(lines[startLine - 1] || "");
    const match = /^\s*#\s*define\s+([A-Za-z_][A-Za-z0-9_]*)(\s*\([^)]*\))?\s*(.*)$/.exec(first);
    if (!match)
        return null;
    const name = match[1];
    const hasParameters = Boolean(match[2]);
    const bodyParts = [];
    let lineNo = startLine;
    let bodyPart = String(match[3] || "");
    while (true) {
        const hasContinuation = /\\\s*$/.test(bodyPart);
        bodyParts.push(bodyPart.replace(/\\\s*$/, "").trimEnd());
        if (!hasContinuation || lineNo >= endLine)
            break;
        lineNo += 1;
        bodyPart = (0, hlsl_parser_shared_1.stripLineComment)(lines[lineNo - 1] || "");
    }
    return {
        name,
        hasParameters,
        body: bodyParts.join("\n").trim(),
        endLine: lineNo,
    };
}
function parseStructHeaderAtLine(line) {
    const match = /^\s*(?:\[[^\]]+\]\s*)*(typedef\s+)?struct\b(?:\s+([A-Za-z_][A-Za-z0-9_]*))?/.exec(String(line || ""));
    if (!match)
        return null;
    return {
        isTypedef: Boolean(match[1]),
        tagName: match[2] ? String(match[2]).trim() : null,
    };
}
function parseTypedefStructAliasFromRange(lines, startLine, endLine) {
    const block = lines
        .slice(Math.max(0, startLine - 1), Math.max(startLine - 1, endLine))
        .map((text) => (0, hlsl_parser_shared_1.stripLineComment)(text || ""))
        .join("\n");
    const match = /}\s*([A-Za-z_][A-Za-z0-9_]*)\s*;/.exec(block);
    return match?.[1] ? String(match[1]).trim() : null;
}
function parseStructLikeFieldStatement(statement) {
    const trimmed = statement.trim();
    if (!trimmed)
        return [];
    if (/^#/.test(trimmed))
        return [];
    if (/^(if|for|while|switch|case|else|return|break|continue|discard|do)\b/i.test(trimmed))
        return [];
    if (/^(struct|cbuffer|typedef|namespace)\b/i.test(trimmed))
        return [];
    if (/\(/.test(trimmed))
        return [];
    const fieldMatch = /^\s*(?:\[[^\]]+\]\s*)*([A-Za-z_][A-Za-z0-9_<>\[\]]*(?:\s+[A-Za-z_][A-Za-z0-9_<>\[\]]*)*)\s+(.+?)\s*;\s*$/
        .exec(trimmed);
    if (!fieldMatch)
        return [];
    const typeName = fieldMatch[1].trim();
    const declarators = (0, signature_utils_1.splitTopLevelCommaSegments)(fieldMatch[2])
        .map((segment) => segment.text.trim())
        .filter(Boolean);
    if (!typeName || declarators.length === 0)
        return [];
    const parsed = [];
    for (const declaratorRaw of declarators) {
        const declarator = declaratorRaw
            .replace(/\s*=\s*.+$/, "")
            .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/i, "")
            .trim();
        const name = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(declarator)?.[1] || "";
        if (!name)
            continue;
        parsed.push({
            typeName,
            name,
            sourceFragment: trimmed,
        });
    }
    return parsed;
}
function collectStructLikeFieldsFromText(input) {
    const out = [];
    for (const segment of String(input || "").split(";")) {
        const trimmed = segment.trim();
        if (!trimmed)
            continue;
        const parsed = parseStructLikeFieldStatement(`${trimmed};`);
        if (parsed.length === 0)
            continue;
        out.push(...parsed);
    }
    return out;
}
function collectStructLikeFieldsFromLine(lineText, macroDefinitions, depth = 0, seenMacros = new Set()) {
    const direct = collectStructLikeFieldsFromText(lineText);
    if (direct.length > 0)
        return direct;
    if (depth >= 4)
        return [];
    const macroCall = /^\s*([A-Za-z_][A-Za-z0-9_]*)(?:\s*\([^;]*\))?\s*;?\s*$/.exec(String(lineText || ""));
    if (!macroCall)
        return [];
    const macroName = macroCall[1];
    if (!macroDefinitions.has(macroName) || seenMacros.has(macroName))
        return [];
    seenMacros.add(macroName);
    const macroBody = String(macroDefinitions.get(macroName) || "");
    const expanded = [];
    const fromWhole = collectStructLikeFieldsFromText(macroBody);
    if (fromWhole.length > 0) {
        expanded.push(...fromWhole);
    }
    else {
        for (const bodyLine of macroBody.split("\n")) {
            expanded.push(...collectStructLikeFieldsFromLine(bodyLine, macroDefinitions, depth + 1, seenMacros));
        }
    }
    seenMacros.delete(macroName);
    return expanded;
}
