"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.makeRange = makeRange;
exports.getWordAtPosition = getWordAtPosition;
exports.isPositionInComment = isPositionInComment;
exports.lineIncludesCursor = lineIncludesCursor;
exports.locationFromSymbol = locationFromSymbol;
const text_mask_1 = require("../semantic/text-mask");
function makeRange(startLine, startCol, endLine, endCol) {
    return {
        start: { line: startLine, col: startCol },
        end: { line: endLine, col: endCol },
    };
}
function getWordAtPosition(index, line, col) {
    const text = index.lines[line - 1] || "";
    if (!text)
        return null;
    const clamped = Math.max(1, Math.min(col, text.length + 1));
    const left = text.slice(0, clamped - 1);
    const right = text.slice(clamped - 1);
    const leftMatch = left.match(/[A-Za-z0-9_]+$/);
    const rightMatch = right.match(/^[A-Za-z0-9_]+/);
    const word = `${leftMatch?.[0] || ""}${rightMatch?.[0] || ""}`;
    if (!word)
        return null;
    const startCol = (leftMatch ? left.length - leftMatch[0].length : left.length) + 1;
    const endCol = startCol + word.length;
    return { word, startCol, endCol };
}
function isPositionInComment(index, line, col) {
    const ctx = (0, text_mask_1.getLexicalContextAtPosition)(index.source, line, col);
    return ctx.inLineComment || ctx.inBlockComment;
}
function lineIncludesCursor(range, line, col) {
    if (line < range.start.line || line > range.end.line)
        return false;
    if (line === range.start.line && col < range.start.col)
        return false;
    if (line === range.end.line && col > range.end.col)
        return false;
    return true;
}
function locationFromSymbol(symbol, score = 0, reason = "symbol") {
    return {
        fileId: symbol.fileId,
        range: symbol.range,
        score,
        reason,
    };
}
