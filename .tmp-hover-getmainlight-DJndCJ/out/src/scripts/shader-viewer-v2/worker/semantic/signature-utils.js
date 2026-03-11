"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.splitTopLevelCommaSegments = splitTopLevelCommaSegments;
exports.parseParamCountFromSignature = parseParamCountFromSignature;
exports.parseParamTypesFromSignature = parseParamTypesFromSignature;
const type_system_1 = require("./type-system");
// Split comma-separated text while preserving nested () [] {} groups.
function splitTopLevelCommaSegments(input) {
    const out = [];
    let current = "";
    let segmentStart = 0;
    let paren = 0;
    let bracket = 0;
    let brace = 0;
    for (let i = 0; i < input.length; i += 1) {
        const ch = input[i];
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
        if (ch === "," && paren === 0 && bracket === 0 && brace === 0) {
            out.push({ text: current, start: segmentStart, end: i });
            current = "";
            segmentStart = i + 1;
            continue;
        }
        current += ch;
    }
    if (current.length > 0 || out.length === 0) {
        out.push({ text: current, start: segmentStart, end: input.length });
    }
    return out;
}
function parseParamCountFromSignature(signature) {
    const text = (signature || "").trim();
    if (!text)
        return null;
    const start = text.indexOf("(");
    const end = text.lastIndexOf(")");
    if (start < 0 || end <= start)
        return null;
    const inside = text.slice(start + 1, end).trim();
    if (!inside || inside === "void")
        return 0;
    return splitTopLevelCommaSegments(inside)
        .map((item) => item.text.trim())
        .filter(Boolean).length;
}
// Parse signature parameter types with light normalization for HLSL qualifiers/attributes.
function parseParamTypesFromSignature(signature) {
    const text = (signature || "").trim();
    if (!text)
        return [];
    const start = text.indexOf("(");
    const end = text.lastIndexOf(")");
    if (start < 0 || end <= start)
        return [];
    const inside = text.slice(start + 1, end).trim();
    if (!inside || inside === "void")
        return [];
    return splitTopLevelCommaSegments(inside)
        .map((item) => item.text.trim())
        .filter(Boolean)
        .map((raw) => {
        const noDefault = raw.replace(/\s*=\s*.+$/, "").trim();
        const noSemantic = noDefault.replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?\s*$/, "").trim();
        const noAttrs = noSemantic.replace(/\[[^\]]+\]\s*/g, "").trim();
        const words = noAttrs.split(/\s+/).filter(Boolean);
        if (words.length === 0)
            return null;
        const paramName = words.at(-1) || "";
        const typeWords = words
            .slice(0, -1)
            .filter((word) => !/^(in|out|inout|uniform|const|precise|volatile|row_major|column_major|nointerpolation|linear|centroid|sample)$/i.test(word));
        if (typeWords.length === 0) {
            return /^[A-Za-z_][A-Za-z0-9_]*$/.test(paramName) ? (0, type_system_1.normalizeTypeName)(paramName) : null;
        }
        return (0, type_system_1.normalizeTypeName)(typeWords.join(" "));
    });
}
