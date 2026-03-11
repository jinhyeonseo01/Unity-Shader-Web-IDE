"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.normalizeIncludeLiteral = normalizeIncludeLiteral;
exports.isCursorInRange = isCursorInRange;
exports.buildIncludeLookup = buildIncludeLookup;
exports.resolveIncludeTargetFromLookup = resolveIncludeTargetFromLookup;
function toSourceFileId(edge) {
    return String(edge.sourceFileId || edge.fileId || "").trim();
}
function normalizeBaseLiteral(value) {
    const normalized = String(value || "").trim().replace(/\\/g, "/");
    if (!normalized)
        return "";
    const chunks = normalized.split("/");
    return String(chunks[chunks.length - 1] || "").trim();
}
function normalizeIncludeLiteral(value) {
    return String(value || "").trim().replace(/\\/g, "/");
}
function isCursorInRange(range, line, col) {
    if (!range)
        return false;
    if (line < range.start.line || line > range.end.line)
        return false;
    if (line === range.start.line && col < range.start.col)
        return false;
    if (line === range.end.line && col > range.end.col)
        return false;
    return true;
}
function buildIncludeLookup(includeGraph, sourceFileId) {
    const byLiteral = new Map();
    const byBaseLiteral = new Map();
    const byLine = new Map();
    const ranged = [];
    for (const edge of includeGraph || []) {
        if (toSourceFileId(edge) !== sourceFileId)
            continue;
        const target = String(edge.target || "").trim();
        if (!target)
            continue;
        const normalizedLiteral = normalizeIncludeLiteral(edge.literal);
        const baseLiteral = normalizeBaseLiteral(normalizedLiteral);
        const line = Number(edge.range?.start?.line || 0);
        if (normalizedLiteral && !byLiteral.has(normalizedLiteral)) {
            byLiteral.set(normalizedLiteral, target);
        }
        if (baseLiteral && !byBaseLiteral.has(baseLiteral)) {
            byBaseLiteral.set(baseLiteral, target);
        }
        if (line > 0 && !byLine.has(line)) {
            byLine.set(line, target);
        }
        ranged.push({
            normalizedLiteral,
            baseLiteral,
            target,
            range: edge.range,
        });
    }
    return {
        byLiteral,
        byBaseLiteral,
        byLine,
        ranged,
    };
}
function resolveIncludeTargetFromLookup(lookup, position, literal) {
    const normalizedLiteral = normalizeIncludeLiteral(literal);
    if (normalizedLiteral) {
        const literalTarget = lookup.byLiteral.get(normalizedLiteral);
        if (literalTarget)
            return literalTarget;
    }
    const lineTarget = lookup.byLine.get(position.line);
    if (lineTarget)
        return lineTarget;
    for (const edge of lookup.ranged) {
        if (isCursorInRange(edge.range, position.line, position.col)) {
            return edge.target;
        }
    }
    if (!normalizedLiteral)
        return null;
    const baseLiteral = normalizeBaseLiteral(normalizedLiteral);
    if (baseLiteral) {
        const baseTarget = lookup.byBaseLiteral.get(baseLiteral);
        if (baseTarget)
            return baseTarget;
    }
    for (const edge of lookup.ranged) {
        const includeLiteral = edge.normalizedLiteral;
        if (!includeLiteral)
            continue;
        if (includeLiteral === normalizedLiteral
            || includeLiteral.endsWith(`/${normalizedLiteral}`)
            || normalizedLiteral.endsWith(`/${includeLiteral}`)) {
            return edge.target;
        }
    }
    return null;
}
