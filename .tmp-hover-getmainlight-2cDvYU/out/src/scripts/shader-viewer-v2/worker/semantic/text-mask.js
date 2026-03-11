"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.getLexicalContextAtPosition = getLexicalContextAtPosition;
exports.maskCommentsPreserveLayout = maskCommentsPreserveLayout;
const MAX_CACHE_ENTRIES = 8;
const lexicalScanCaches = new Map();
function cloneState(state) {
    return {
        inLineComment: state.inLineComment,
        inBlockComment: state.inBlockComment,
        inString: state.inString,
        stringQuote: state.stringQuote,
        escaped: state.escaped,
    };
}
function touchCacheEntry(key, value) {
    lexicalScanCaches.delete(key);
    lexicalScanCaches.set(key, value);
    while (lexicalScanCaches.size > MAX_CACHE_ENTRIES) {
        const oldestKey = lexicalScanCaches.keys().next().value;
        if (!oldestKey)
            break;
        lexicalScanCaches.delete(oldestKey);
    }
}
function buildLexicalCache(source) {
    const normalized = source.replace(/\r\n/g, "\n");
    const lineStarts = [0];
    const lineStates = [{
            inLineComment: false,
            inBlockComment: false,
            inString: false,
            stringQuote: "",
            escaped: false,
        }];
    const state = cloneState(lineStates[0]);
    for (let i = 0; i < normalized.length; i += 1) {
        const ch = normalized[i];
        const next = normalized[i + 1] || "";
        if (state.inLineComment) {
            if (ch === "\n") {
                state.inLineComment = false;
                lineStarts.push(i + 1);
                lineStates.push(cloneState(state));
            }
            continue;
        }
        if (state.inBlockComment) {
            if (ch === "*" && next === "/") {
                state.inBlockComment = false;
                i += 1;
            }
            else if (ch === "\n") {
                lineStarts.push(i + 1);
                lineStates.push(cloneState(state));
            }
            continue;
        }
        if (state.inString) {
            if (state.escaped) {
                state.escaped = false;
            }
            else if (ch === "\\") {
                state.escaped = true;
            }
            else if (ch === state.stringQuote) {
                state.inString = false;
                state.stringQuote = "";
            }
            if (ch === "\n") {
                lineStarts.push(i + 1);
                lineStates.push(cloneState(state));
            }
            continue;
        }
        if (ch === "/" && next === "/") {
            state.inLineComment = true;
            i += 1;
            continue;
        }
        if (ch === "/" && next === "*") {
            state.inBlockComment = true;
            i += 1;
            continue;
        }
        if (ch === "\"" || ch === "'") {
            state.inString = true;
            state.stringQuote = ch;
            state.escaped = false;
            continue;
        }
        if (ch === "\n") {
            lineStarts.push(i + 1);
            lineStates.push(cloneState(state));
        }
    }
    return {
        source,
        normalized,
        lineStarts,
        lineStates,
    };
}
function getLexicalCache(source) {
    const existing = lexicalScanCaches.get(source);
    if (existing) {
        touchCacheEntry(source, existing);
        return existing;
    }
    const built = buildLexicalCache(source);
    touchCacheEntry(source, built);
    return built;
}
function clampLineCol(cache, line, col) {
    const lineCount = cache.lineStarts.length;
    const safeLine = Math.max(1, Math.min(line, lineCount));
    const lineStart = cache.lineStarts[safeLine - 1];
    const nextLineStart = safeLine < lineCount ? cache.lineStarts[safeLine] : cache.normalized.length;
    const lineLength = Math.max(0, nextLineStart - lineStart - (safeLine < lineCount ? 1 : 0));
    const safeCol = Math.max(1, Math.min(col, lineLength + 1));
    return { line: safeLine, col: safeCol };
}
function getLexicalContextAtPosition(source, line, col) {
    const cache = getLexicalCache(source);
    const clamped = clampLineCol(cache, line, col);
    const lineStart = cache.lineStarts[clamped.line - 1];
    const targetOffset = Math.min(cache.normalized.length, lineStart + Math.max(0, clamped.col - 1));
    const state = cloneState(cache.lineStates[clamped.line - 1] || {
        inLineComment: false,
        inBlockComment: false,
        inString: false,
        stringQuote: "",
        escaped: false,
    });
    for (let i = lineStart; i < targetOffset; i += 1) {
        const ch = cache.normalized[i];
        const next = cache.normalized[i + 1] || "";
        if (state.inLineComment) {
            if (ch === "\n")
                state.inLineComment = false;
            continue;
        }
        if (state.inBlockComment) {
            if (ch === "*" && next === "/") {
                state.inBlockComment = false;
                i += 1;
            }
            continue;
        }
        if (state.inString) {
            if (state.escaped) {
                state.escaped = false;
                continue;
            }
            if (ch === "\\") {
                state.escaped = true;
                continue;
            }
            if (ch === state.stringQuote) {
                state.inString = false;
                state.stringQuote = "";
            }
            continue;
        }
        if (ch === "/" && next === "/") {
            state.inLineComment = true;
            i += 1;
            continue;
        }
        if (ch === "/" && next === "*") {
            state.inBlockComment = true;
            i += 1;
            continue;
        }
        if (ch === "\"" || ch === "'") {
            state.inString = true;
            state.stringQuote = ch;
            state.escaped = false;
            continue;
        }
    }
    return {
        inLineComment: state.inLineComment,
        inBlockComment: state.inBlockComment,
        inString: state.inString,
    };
}
// Replace comment spans with spaces while preserving newlines/offsets.
function maskCommentsPreserveLayout(source) {
    const normalized = source.replace(/\r\n/g, "\n");
    let out = "";
    let inLineComment = false;
    let inBlockComment = false;
    let inString = false;
    let stringQuote = "";
    let escaped = false;
    for (let i = 0; i < normalized.length; i += 1) {
        const ch = normalized[i];
        const next = normalized[i + 1] || "";
        if (inLineComment) {
            if (ch === "\n") {
                out += "\n";
                inLineComment = false;
            }
            else {
                out += " ";
            }
            continue;
        }
        if (inBlockComment) {
            if (ch === "*" && next === "/") {
                out += "  ";
                inBlockComment = false;
                i += 1;
            }
            else if (ch === "\n") {
                out += "\n";
            }
            else {
                out += " ";
            }
            continue;
        }
        if (inString) {
            out += ch;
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
            out += "  ";
            inLineComment = true;
            i += 1;
            continue;
        }
        if (ch === "/" && next === "*") {
            out += "  ";
            inBlockComment = true;
            i += 1;
            continue;
        }
        out += ch;
        if (ch === "\"" || ch === "'") {
            inString = true;
            stringQuote = ch;
            escaped = false;
        }
    }
    return out;
}
