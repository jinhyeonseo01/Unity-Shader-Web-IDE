"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeTypeName = normalizeTypeName;
exports.parseNumericType = parseNumericType;
exports.isNumericFamily = isNumericFamily;
exports.typeDistance = typeDistance;
exports.stripOuterParens = stripOuterParens;
function normalizeTypeName(typeName) {
    if (!typeName)
        return null;
    const normalized = typeName
        .replace(/\b(in|out|inout|uniform|const|static|precise|volatile|row_major|column_major)\b/g, "")
        .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?/g, "")
        .replace(/\s*\[[^\]]*\]/g, "")
        .replace(/[?]/g, "")
        .replace(/\s+/g, " ")
        .trim();
    if (!normalized)
        return null;
    const tokens = normalized.split(" ");
    return tokens[tokens.length - 1] || null;
}
function parseNumericType(typeName) {
    const normalized = normalizeTypeName(typeName);
    if (!normalized)
        return null;
    const matrix = /^(bool|int|uint|half|float|double|min16float|min16int|min16uint)([2-4])x([2-4])$/i.exec(normalized);
    if (matrix) {
        return {
            base: matrix[1].toLowerCase(),
            rows: Number(matrix[2]),
            cols: Number(matrix[3]),
        };
    }
    const vector = /^(bool|int|uint|half|float|double|min16float|min16int|min16uint)([2-4])$/i.exec(normalized);
    if (vector) {
        const dim = Number(vector[2]);
        return {
            base: vector[1].toLowerCase(),
            rows: dim,
            cols: 1,
        };
    }
    const scalar = /^(bool|int|uint|half|float|double|min16float|min16int|min16uint)$/i.exec(normalized);
    if (scalar) {
        return {
            base: scalar[1].toLowerCase(),
            rows: 1,
            cols: 1,
        };
    }
    return null;
}
function isNumericFamily(base) {
    return /^(half|float|double|min16float|int|uint|min16int|min16uint)$/.test(base);
}
function typeDistance(expectedType, actualType) {
    const expected = normalizeTypeName(expectedType);
    const actual = normalizeTypeName(actualType);
    if (!expected || !actual)
        return 4;
    if (expected === actual)
        return 0;
    const expectedShape = parseNumericType(expected);
    const actualShape = parseNumericType(actual);
    if (!expectedShape || !actualShape)
        return 8;
    if (expectedShape.rows !== actualShape.rows || expectedShape.cols !== actualShape.cols)
        return 10;
    if (expectedShape.base === actualShape.base)
        return 0;
    if (isNumericFamily(expectedShape.base) && isNumericFamily(actualShape.base))
        return 2;
    return 8;
}
function stripOuterParens(expression) {
    let text = expression.trim();
    while (text.startsWith("(") && text.endsWith(")")) {
        let depth = 0;
        let wrapsWhole = true;
        for (let i = 0; i < text.length; i += 1) {
            const ch = text[i];
            if (ch === "(")
                depth += 1;
            else if (ch === ")")
                depth -= 1;
            if (depth === 0 && i < text.length - 1) {
                wrapsWhole = false;
                break;
            }
        }
        if (!wrapsWhole)
            break;
        text = text.slice(1, -1).trim();
    }
    return text;
}
