"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.evaluateIfExpression = evaluateIfExpression;
exports.evaluateDirectiveProgram = evaluateDirectiveProgram;
const include_graph_utils_1 = require("../include-graph-utils");
const define_table_1 = require("./define-table");
const directive_program_cache_1 = require("./directive-program-cache");
function normalizeGuardExpr(expr) {
    const normalized = String(expr || "").trim().replace(/\s+/g, " ");
    return normalized ? normalized : null;
}
function mergeGuardExpr(stack) {
    const clauses = stack.map((item) => item.activeGuardExpr).filter((item) => Boolean(item));
    if (clauses.length === 0)
        return null;
    return clauses.join(" && ");
}
function toBranchState(active) {
    return active ? "active" : "inactive";
}
function recordLineState(params) {
    const { lineNo, active, guardExpr, activeLines, inactiveLines, lineStates, } = params;
    lineStates.set(lineNo, {
        line: lineNo,
        branchState: toBranchState(active),
        guardExpr,
    });
    if (active)
        activeLines.add(lineNo);
    else
        inactiveLines.add(lineNo);
}
function parseDefineDirective(body) {
    const match = /^([A-Za-z_][A-Za-z0-9_]*)(.*)$/.exec(String(body || "").trim());
    if (!match)
        return null;
    const name = match[1];
    const tail = match[2] || "";
    if (!tail.startsWith("(")) {
        const replacementText = tail.trim();
        return {
            name,
            kind: "object",
            replacementText: replacementText || null,
            parameters: null,
        };
    }
    const closeIdx = tail.indexOf(")");
    if (closeIdx < 0) {
        const replacementText = tail.trim();
        return {
            name,
            kind: "object",
            replacementText: replacementText || null,
            parameters: null,
        };
    }
    const rawParams = tail.slice(1, closeIdx).trim();
    const parameters = rawParams
        ? rawParams.split(",").map((item) => item.trim()).filter(Boolean)
        : [];
    const replacementText = tail.slice(closeIdx + 1).trim();
    return {
        name,
        kind: "function",
        replacementText: replacementText || null,
        parameters,
    };
}
function evaluateIfExpression(rawExpr, defines) {
    const expr = String(rawExpr || "").trim();
    if (!expr)
        return false;
    const normalized = expr
        .replace(/defined\s*\(\s*([A-Za-z_][A-Za-z0-9_]*)\s*\)/g, (_, name) => (defines.has(name) ? "1" : "0"))
        .replace(/\b([A-Za-z_][A-Za-z0-9_]*)\b/g, (_, name) => (defines.has(name) ? "1" : "0"));
    function unwrapOuterParens(value) {
        let next = String(value || "").trim();
        while (next.startsWith("(") && next.endsWith(")")) {
            let depth = 0;
            let fullyWrapped = true;
            for (let index = 0; index < next.length; index += 1) {
                const ch = next[index];
                if (ch === "(")
                    depth += 1;
                else if (ch === ")")
                    depth -= 1;
                if (depth === 0 && index < next.length - 1) {
                    fullyWrapped = false;
                    break;
                }
                if (depth < 0) {
                    fullyWrapped = false;
                    break;
                }
            }
            if (!fullyWrapped || depth !== 0)
                break;
            next = next.slice(1, -1).trim();
        }
        return next;
    }
    function splitTopLevel(value, operator) {
        const parts = [];
        let depth = 0;
        let segmentStart = 0;
        for (let index = 0; index < value.length; index += 1) {
            const ch = value[index];
            if (ch === "(") {
                depth += 1;
                continue;
            }
            if (ch === ")") {
                depth = Math.max(0, depth - 1);
                continue;
            }
            if (depth === 0 && value.slice(index, index + operator.length) === operator) {
                parts.push(value.slice(segmentStart, index).trim());
                segmentStart = index + operator.length;
                index += operator.length - 1;
            }
        }
        if (parts.length === 0)
            return null;
        parts.push(value.slice(segmentStart).trim());
        return parts;
    }
    function evaluateNormalizedClause(rawClause) {
        const clause = unwrapOuterParens(rawClause);
        if (!clause)
            return false;
        const orParts = splitTopLevel(clause, "||");
        if (orParts) {
            return orParts.some((part) => evaluateNormalizedClause(part));
        }
        const andParts = splitTopLevel(clause, "&&");
        if (andParts) {
            return andParts.every((part) => evaluateNormalizedClause(part));
        }
        let cursor = 0;
        let negationCount = 0;
        while (cursor < clause.length) {
            const ch = clause[cursor];
            if (/\s/.test(ch)) {
                cursor += 1;
                continue;
            }
            if (ch !== "!")
                break;
            negationCount += 1;
            cursor += 1;
        }
        if (negationCount > 0) {
            const inner = clause.slice(cursor).trim();
            const value = evaluateNormalizedClause(inner);
            return negationCount % 2 === 1 ? !value : value;
        }
        if (/^\d+$/.test(clause)) {
            return Number(clause) !== 0;
        }
        return true;
    }
    return evaluateNormalizedClause(normalized);
}
function finalizeBranchFrames(lineStates, lineCount) {
    const branchFrames = [];
    let rangeStart = 1;
    let previous = lineStates.get(1) || {
        line: 1,
        branchState: "active",
        guardExpr: null,
    };
    for (let lineNo = 2; lineNo <= lineCount; lineNo += 1) {
        const state = lineStates.get(lineNo);
        if (!state)
            continue;
        if (state.branchState === previous.branchState && state.guardExpr === previous.guardExpr) {
            continue;
        }
        branchFrames.push({
            startLine: rangeStart,
            endLine: lineNo - 1,
            directive: "region",
            guardExpr: previous.guardExpr,
            branchState: previous.branchState,
        });
        rangeStart = lineNo;
        previous = state;
    }
    if (lineCount > 0) {
        branchFrames.push({
            startLine: rangeStart,
            endLine: lineCount,
            directive: "region",
            guardExpr: previous.guardExpr,
            branchState: previous.branchState,
        });
    }
    return branchFrames;
}
function evaluateDirectiveProgram(params) {
    const program = (0, directive_program_cache_1.getLocalDirectiveProgram)({
        fileId: params.fileId,
        source: params.source,
        includeGraph: params.includeGraph,
    });
    const activeLines = new Set();
    const inactiveLines = new Set();
    const includeDirectives = [];
    const lineStates = new Map();
    let activeDefineTable = (0, define_table_1.cloneActiveDefineTable)(params.initialActiveDefineTable);
    let defines = new Set(activeDefineTable.keys());
    const stack = [];
    let currentActive = true;
    let hasUnbalancedConditionals = false;
    let currentGuardExpr = null;
    const refreshCurrentGuardExpr = () => {
        currentGuardExpr = mergeGuardExpr(stack);
        return currentGuardExpr;
    };
    const recordCurrentLineState = (lineNo, active = currentActive, guardExpr = currentGuardExpr) => {
        recordLineState({
            lineNo,
            active,
            guardExpr,
            activeLines,
            inactiveLines,
            lineStates,
        });
    };
    for (let lineNo = 1; lineNo <= program.lines.length; lineNo += 1) {
        const raw = program.lines[lineNo - 1] || "";
        const text = (0, directive_program_cache_1.stripLineComment)(raw).trim();
        const directive = /^#\s*([A-Za-z_][A-Za-z0-9_]*)(?:\s+(.*))?$/.exec(text);
        if (!directive) {
            recordCurrentLineState(lineNo);
            continue;
        }
        const keyword = directive[1];
        const body = String(directive[2] || "").trim();
        const lowered = keyword.toLowerCase();
        if (lowered === "define") {
            const guardExpr = currentGuardExpr;
            recordCurrentLineState(lineNo, currentActive, guardExpr);
            if (!currentActive)
                continue;
            const parsed = parseDefineDirective(body);
            if (!parsed)
                continue;
            (0, define_table_1.applyActiveDefine)(activeDefineTable, defines, {
                name: parsed.name,
                source: "directive",
                kind: parsed.kind,
                originFileId: params.fileId,
                line: lineNo,
                guardExpr,
                replacementText: parsed.replacementText,
                parameters: parsed.parameters,
            });
            continue;
        }
        if (lowered === "undef") {
            const guardExpr = currentGuardExpr;
            recordCurrentLineState(lineNo, currentActive, guardExpr);
            if (!currentActive)
                continue;
            const match = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(body);
            if (match)
                (0, define_table_1.removeActiveDefine)(activeDefineTable, defines, match[1]);
            continue;
        }
        if (lowered === "include" || lowered === "include_with_pragmas") {
            const guardExpr = currentGuardExpr;
            const includeMatch = /(?:"([^"]+)"|<([^>]+)>)/.exec(body);
            const literal = (includeMatch?.[1] || includeMatch?.[2] || "").trim();
            const targetFileId = currentActive
                ? (0, include_graph_utils_1.resolveIncludeTargetFromLookup)(program.includeLookup, { line: lineNo, col: 1 }, literal)
                : null;
            includeDirectives.push({
                line: lineNo,
                literal,
                kind: lowered === "include_with_pragmas" ? "include_with_pragmas" : "include",
                active: currentActive,
                targetFileId,
            });
            recordCurrentLineState(lineNo, currentActive, guardExpr);
            if (currentActive
                && params.expandIncludes
                && targetFileId
                && typeof params.evaluateInclude === "function") {
                const nextDefineTable = params.evaluateInclude(targetFileId, activeDefineTable);
                if (nextDefineTable) {
                    activeDefineTable = (0, define_table_1.cloneActiveDefineTable)(nextDefineTable);
                    defines = new Set(activeDefineTable.keys());
                }
            }
            continue;
        }
        if (lowered === "ifdef") {
            const name = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(body)?.[1] || "";
            const guardExpr = normalizeGuardExpr(`defined(${name})`);
            const branchActive = currentActive && defines.has(name);
            stack.push({
                parentActive: currentActive,
                branchTaken: branchActive,
                currentActive: branchActive,
                activeGuardExpr: guardExpr,
                takenExprs: guardExpr ? [guardExpr] : [],
            });
            currentActive = branchActive;
            recordCurrentLineState(lineNo, branchActive, refreshCurrentGuardExpr());
            continue;
        }
        if (lowered === "ifndef") {
            const name = /^([A-Za-z_][A-Za-z0-9_]*)/.exec(body)?.[1] || "";
            const guardExpr = normalizeGuardExpr(`!defined(${name})`);
            const branchActive = currentActive && !defines.has(name);
            stack.push({
                parentActive: currentActive,
                branchTaken: branchActive,
                currentActive: branchActive,
                activeGuardExpr: guardExpr,
                takenExprs: guardExpr ? [guardExpr] : [],
            });
            currentActive = branchActive;
            recordCurrentLineState(lineNo, branchActive, refreshCurrentGuardExpr());
            continue;
        }
        if (lowered === "if") {
            const guardExpr = normalizeGuardExpr(body) || "0";
            const branchActive = currentActive && evaluateIfExpression(body, defines);
            stack.push({
                parentActive: currentActive,
                branchTaken: branchActive,
                currentActive: branchActive,
                activeGuardExpr: guardExpr,
                takenExprs: [guardExpr],
            });
            currentActive = branchActive;
            recordCurrentLineState(lineNo, branchActive, refreshCurrentGuardExpr());
            continue;
        }
        if (lowered === "elif") {
            const frame = stack[stack.length - 1];
            if (!frame) {
                hasUnbalancedConditionals = true;
                recordCurrentLineState(lineNo);
                continue;
            }
            const guardExpr = normalizeGuardExpr(body) || "0";
            frame.activeGuardExpr = guardExpr;
            if (!frame.takenExprs.includes(guardExpr)) {
                frame.takenExprs.push(guardExpr);
            }
            const branchActive = frame.parentActive && !frame.branchTaken && evaluateIfExpression(body, defines);
            frame.currentActive = branchActive;
            if (branchActive) {
                frame.branchTaken = true;
            }
            currentActive = frame.currentActive;
            recordCurrentLineState(lineNo, frame.currentActive, refreshCurrentGuardExpr());
            continue;
        }
        if (lowered === "else") {
            const frame = stack[stack.length - 1];
            if (!frame) {
                hasUnbalancedConditionals = true;
                recordCurrentLineState(lineNo);
                continue;
            }
            const fallbackGuard = frame.takenExprs.length > 0
                ? `!(${frame.takenExprs.join(" || ")})`
                : null;
            frame.activeGuardExpr = normalizeGuardExpr(fallbackGuard);
            frame.currentActive = frame.parentActive && !frame.branchTaken;
            frame.branchTaken = true;
            currentActive = frame.currentActive;
            recordCurrentLineState(lineNo, frame.currentActive, refreshCurrentGuardExpr());
            continue;
        }
        if (lowered === "endif") {
            recordCurrentLineState(lineNo);
            const frame = stack.pop();
            if (!frame) {
                hasUnbalancedConditionals = true;
                continue;
            }
            currentActive = frame.parentActive;
            refreshCurrentGuardExpr();
            continue;
        }
        recordCurrentLineState(lineNo);
    }
    if (stack.length > 0) {
        hasUnbalancedConditionals = true;
    }
    return {
        activeLines,
        inactiveLines,
        externalDefines: new Set(params.externalDefineNames),
        defines: new Set(activeDefineTable.keys()),
        activeDefineTable,
        includeDirectives,
        hasUnbalancedConditionals,
        branchFrames: finalizeBranchFrames(lineStates, program.lines.length),
        lineStates,
    };
}
