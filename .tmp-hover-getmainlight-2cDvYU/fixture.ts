
import fs from "node:fs";
import path from "node:path";
import { DEFAULT_UNITY_LANGUAGE_CATALOG } from "D:/Files/_Projects/_Github IOs/Learning-Modern-Unity-Shaders/src/scripts/shader-viewer-v2/language/catalog";
import { IndexStore } from "D:/Files/_Projects/_Github IOs/Learning-Modern-Unity-Shaders/src/scripts/shader-viewer-v2/worker/index-store";
import { parseDocument } from "D:/Files/_Projects/_Github IOs/Learning-Modern-Unity-Shaders/src/scripts/shader-viewer-v2/worker/parse-document";
import { provideHover } from "D:/Files/_Projects/_Github IOs/Learning-Modern-Unity-Shaders/src/scripts/shader-viewer-v2/worker/providers/hover";
import { createQueryEngineSync } from "D:/Files/_Projects/_Github IOs/Learning-Modern-Unity-Shaders/src/scripts/shader-viewer-v2/worker/semantic/query-engine";

function loadChunks(pubRoot: string, indexPathRel: string) {
  const indexPath = path.join(pubRoot, indexPathRel.replace(/^\/+/, ""));
  const index = JSON.parse(fs.readFileSync(indexPath, "utf8"));
  const symbols: any[] = [];
  const references: any[] = [];
  for (const entry of index.chunks || []) {
    const chunkPath = path.join(path.dirname(indexPath), path.basename(String(entry.path || "")));
    const chunk = JSON.parse(fs.readFileSync(chunkPath, "utf8"));
    symbols.push(...(chunk.symbols || []));
    references.push(...(chunk.references || []));
  }
  return { symbols, references };
}

function loadTypeEntries(pubRoot: string, tablePaths: string[]) {
  const types: any[] = [];
  for (const rel of tablePaths || []) {
    const indexPath = path.join(pubRoot, rel.replace(/^\/+/, ""));
    const index = JSON.parse(fs.readFileSync(indexPath, "utf8"));
    for (const entry of index.chunks || []) {
      const chunkPath = path.join(path.dirname(indexPath), path.basename(String(entry.path || "")));
      const chunk = JSON.parse(fs.readFileSync(chunkPath, "utf8"));
      types.push(...(chunk.types || []));
    }
  }
  return types;
}

function loadBindingEntries(pubRoot: string, tablePaths: string[]) {
  const bindings: any[] = [];
  for (const rel of tablePaths || []) {
    const indexPath = path.join(pubRoot, rel.replace(/^\/+/, ""));
    const index = JSON.parse(fs.readFileSync(indexPath, "utf8"));
    for (const entry of index.chunks || []) {
      const chunkPath = path.join(path.dirname(indexPath), path.basename(String(entry.path || "")));
      const chunk = JSON.parse(fs.readFileSync(chunkPath, "utf8"));
      bindings.push(...(chunk.bindings || []));
    }
  }
  return bindings;
}

async function run() {
  const root = process.cwd();
  const manifestPath = path.join(root, "book/public/generated/urp-17.3.0/viewer-v2/manifest.json");
  const manifest = JSON.parse(fs.readFileSync(manifestPath, "utf8"));
  const pubRoot = path.join(root, "book/public");
  const domains = {
    macro: loadChunks(pubRoot, manifest.domainIndexPaths.macro),
    include: loadChunks(pubRoot, manifest.domainIndexPaths.include),
    type: loadChunks(pubRoot, manifest.domainIndexPaths.type),
    value: loadChunks(pubRoot, manifest.domainIndexPaths.value),
  };
  const lightingFileId = "<URP>/ShaderLibrary/Lighting.hlsl";
  const realtimeFileId = "<URP>/ShaderLibrary/RealtimeLights.hlsl";
  const lightingPath = path.join(root, "Packages/com.unity.render-pipelines.universal/ShaderLibrary/Lighting.hlsl");
  const lightingSource = fs.readFileSync(lightingPath, "utf8");
  const lines = lightingSource.replace(/
/g, "
").split("
");
  const lineNo = 308;
  const lineText = lines[lineNo - 1];
  const col = lineText.indexOf("GetMainLight") + 3;

  const store = new IndexStore();
  store.configure({
    schemaVersion: "4.0",
    catalog: DEFAULT_UNITY_LANGUAGE_CATALOG,
    files: manifest.files.map((file: any) => ({ fileId: file.fileId, language: file.language, lineCount: file.lineCount })),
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

  const doc = parseDocument({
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

  const engine = createQueryEngineSync(store, lightingFileId);
  if (!engine) throw new Error("engine missing");
  const call = engine.resolveCall({ line: lineNo, col });
  const hover = await provideHover(store, lightingFileId, { line: lineNo, col });
  console.log(JSON.stringify({
    lineText,
    col,
    call: call ? {
      name: call.call.name,
      argCount: call.call.argCount,
      argTypes: call.argTypes,
      ranked: call.ranked.slice(0, 4).map((s: any) => ({ line: s.range.start.line, signature: s.signature, symbolId: s.symbolId })),
      best: call.best ? { line: call.best.range.start.line, signature: call.best.signature, symbolId: call.best.symbolId } : null,
    } : null,
    hover,
  }, null, 2));
}

run().catch((error) => {
  console.error(error?.stack || String(error));
  process.exitCode = 1;
});
