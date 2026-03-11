"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.cloneActiveDefineTable = cloneActiveDefineTable;
exports.applyActiveDefine = applyActiveDefine;
exports.removeActiveDefine = removeActiveDefine;
exports.createInitialDefineState = createInitialDefineState;
exports.fingerprintActiveDefineTable = fingerprintActiveDefineTable;
exports.clearDefineTableFingerprintCache = clearDefineTableFingerprintCache;
let defineTableFingerprintCache = new WeakMap();
function cloneActiveDefineTable(table) {
    const next = new Map();
    for (const [name, descriptor] of table) {
        next.set(name, {
            ...descriptor,
            parameters: descriptor.parameters ? [...descriptor.parameters] : null,
        });
    }
    const cachedFingerprint = defineTableFingerprintCache.get(table);
    if (cachedFingerprint) {
        defineTableFingerprintCache.set(next, cachedFingerprint);
    }
    return next;
}
function applyActiveDefine(activeDefineTable, defines, descriptor) {
    const name = String(descriptor.name || "").trim();
    if (!name)
        return;
    defineTableFingerprintCache.delete(activeDefineTable);
    activeDefineTable.set(name, {
        ...descriptor,
        name,
        parameters: descriptor.parameters ? [...descriptor.parameters] : null,
    });
    defines.add(name);
}
function removeActiveDefine(activeDefineTable, defines, name) {
    const normalized = String(name || "").trim();
    if (!normalized)
        return;
    defineTableFingerprintCache.delete(activeDefineTable);
    activeDefineTable.delete(normalized);
    defines.delete(normalized);
}
function createInitialDefineState(externalDefines) {
    const externalDefineNames = new Set();
    const activeDefineTable = new Map();
    const defines = new Set();
    for (const rawDefine of externalDefines || []) {
        const name = String(rawDefine || "").trim();
        if (!name)
            continue;
        externalDefineNames.add(name);
        applyActiveDefine(activeDefineTable, defines, {
            name,
            source: "external",
            kind: "external",
            originFileId: null,
            line: null,
            guardExpr: null,
            replacementText: null,
            parameters: null,
        });
    }
    return {
        externalDefineNames,
        activeDefineTable,
    };
}
function fingerprintActiveDefineTable(activeDefineTable) {
    const cached = defineTableFingerprintCache.get(activeDefineTable);
    if (cached) {
        return cached;
    }
    const fingerprint = [...activeDefineTable.entries()]
        .sort(([left], [right]) => left.localeCompare(right, "en", { sensitivity: "base" }))
        .map(([, descriptor]) => [
        descriptor.name,
        descriptor.source,
        descriptor.kind,
        descriptor.originFileId || "",
        descriptor.line ?? "",
        descriptor.guardExpr || "",
        descriptor.replacementText || "",
        descriptor.parameters?.join(",") || "",
    ].join("|"))
        .join("\u001f");
    defineTableFingerprintCache.set(activeDefineTable, fingerprint);
    return fingerprint;
}
function clearDefineTableFingerprintCache() {
    defineTableFingerprintCache = new WeakMap();
}
