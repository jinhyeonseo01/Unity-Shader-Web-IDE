"use strict";
var __importDefault = (this && this.__importDefault) || function (mod) {
    return (mod && mod.__esModule) ? mod : { "default": mod };
};
Object.defineProperty(exports, "__esModule", { value: true });
const node_fs_1 = __importDefault(require("node:fs"));
const node_path_1 = __importDefault(require("node:path"));
const catalog_1 = require("D:/Files/_Projects/_Github IOs/Learning-Modern-Unity-Shaders/src/scripts/shader-viewer-v2/language/catalog");
const index_store_1 = require("D:/Files/_Projects/_Github IOs/Learning-Modern-Unity-Shaders/src/scripts/shader-viewer-v2/worker/index-store");
const parse_document_1 = require("D:/Files/_Projects/_Github IOs/Learning-Modern-Unity-Shaders/src/scripts/shader-viewer-v2/worker/parse-document");
const hover_1 = require("D:/Files/_Projects/_Github IOs/Learning-Modern-Unity-Shaders/src/scripts/shader-viewer-v2/worker/providers/hover");
const query_engine_1 = require("D:/Files/_Projects/_Github IOs/Learning-Modern-Unity-Shaders/src/scripts/shader-viewer-v2/worker/semantic/query-engine");
function loadChunks(pubRoot, indexPathRel) {
    const indexPath = node_path_1.default.join(pubRoot, indexPathRel.replace(/^\/+/, ""));
    const index = JSON.parse(node_fs_1.default.readFileSync(indexPath, "utf8"));
    const symbols = [];
    const references = [];
    for (const entry of index.chunks || []) {
        const chunkPath = node_path_1.default.join(node_path_1.default.dirname(indexPath), node_path_1.default.basename(String(entry.path || "")));
        const chunk = JSON.parse(node_fs_1.default.readFileSync(chunkPath, "utf8"));
        symbols.push(...(chunk.symbols || []));
        references.push(...(chunk.references || []));
    }
    return { symbols, references };
}
function loadTypeEntries(pubRoot, tablePaths) {
    const types = [];
    for (const rel of tablePaths || []) {
        const indexPath = node_path_1.default.join(pubRoot, rel.replace(/^\/+/, ""));
        const index = JSON.parse(node_fs_1.default.readFileSync(indexPath, "utf8"));
        for (const entry of index.chunks || []) {
            const chunkPath = node_path_1.default.join(node_path_1.default.dirname(indexPath), node_path_1.default.basename(String(entry.path || "")));
            const chunk = JSON.parse(node_fs_1.default.readFileSync(chunkPath, "utf8"));
            types.push(...(chunk.types || []));
        }
    }
    return types;
}
function loadBindingEntries(pubRoot, tablePaths) {
    const bindings = [];
    for (const rel of tablePaths || []) {
        const indexPath = node_path_1.default.join(pubRoot, rel.replace(/^\/+/, ""));
        const index = JSON.parse(node_fs_1.default.readFileSync(indexPath, "utf8"));
        for (const entry of index.chunks || []) {
            const chunkPath = node_path_1.default.join(node_path_1.default.dirname(indexPath), node_path_1.default.basename(String(entry.path || "")));
            const chunk = JSON.parse(node_fs_1.default.readFileSync(chunkPath, "utf8"));
            bindings.push(...(chunk.bindings || []));
        }
    }
    return bindings;
}
async function run() {
    const root = process.cwd();
    const manifestPath = node_path_1.default.join(root, "book/public/generated/urp-17.3.0/viewer-v2/manifest.json");
    const manifest = JSON.parse(node_fs_1.default.readFileSync(manifestPath, "utf8"));
    const pubRoot = node_path_1.default.join(root, "book/public");
    const domains = {
        macro: loadChunks(pubRoot, manifest.domainIndexPaths.macro),
        include: loadChunks(pubRoot, manifest.domainIndexPaths.include),
        type: loadChunks(pubRoot, manifest.domainIndexPaths.type),
        value: loadChunks(pubRoot, manifest.domainIndexPaths.value),
    };
    const lightingFileId = "<URP>/ShaderLibrary/Lighting.hlsl";
    const realtimeFileId = "<URP>/ShaderLibrary/RealtimeLights.hlsl";
    const lightingPath = node_path_1.default.join(root, "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl");
    const lightingSource = node_fs_1.default.readFileSync(lightingPath, "utf8");
    const lines = lightingSource.replace(/
        / g, ", ").split(", "););
    const lineNo = 308;
    const lineText = lines[lineNo - 1];
    const col = lineText.indexOf("GetMainLight") + 3;
    const store = new index_store_1.IndexStore();
    store.configure({
        schemaVersion: "4.0",
        catalog: catalog_1.DEFAULT_UNITY_LANGUAGE_CATALOG,
        files: manifest.files.map((file) => ({ fileId: file.fileId, language: file.language, lineCount: file.lineCount })),
        domains,
        types: loadTypeEntries(pubRoot, manifest.typeTablePaths),
        bindings: loadBindingEntries(pubRoot, manifest.bindingTablePaths),
        includeGraph: [{
                sourceFileId: lightingFileId,
                literal: "RealtimeLights.hlsl",
                target: realtimeFileId,
                kind: "include",
                languageContext: "hlsl",
                range: { start: { line: 12, col: 1 }, end: { line: 12, col: 30 } },
            }],
    });
    const doc = (0, parse_document_1.parseDocument)({
        fileId: lightingFileId,
        language: "hlsl",
        source: lightingSource,
        version: 1,
        includeGraph: [{
                sourceFileId: lightingFileId,
                literal: "RealtimeLights.hlsl",
                target: realtimeFileId,
                kind: "include",
                range: { start: { line: 12, col: 1 }, end: { line: 12, col: 30 } },
            }],
    });
    store.setDocument(doc);
    const engine = (0, query_engine_1.createQueryEngineSync)(store, lightingFileId);
    if (!engine)
        throw new Error("engine missing");
    const call = engine.resolveCall({ line: lineNo, col });
    const hover = await (0, hover_1.provideHover)(store, lightingFileId, { line: lineNo, col });
    console.log(JSON.stringify({
        lineText,
        col,
        call: call ? {
            name: call.call.name,
            argCount: call.call.argCount,
            argTypes: call.argTypes,
            ranked: call.ranked.slice(0, 4).map((s) => ({ line: s.range.start.line, signature: s.signature, symbolId: s.symbolId })),
            best: call.best ? { line: call.best.range.start.line, signature: call.best.signature, symbolId: call.best.symbolId } : null,
        } : null,
        hover,
    }, null, 2));
}
run().catch((error) => {
    console.error(error?.stack || String(error));
    process.exitCode = 1;
});
