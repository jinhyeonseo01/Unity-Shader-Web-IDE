import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import { collectUnityLanguageCatalog } from "./collect-unity-language-catalog.mjs";

const SCHEMA_VERSION = "3.0";
const DEFAULT_CHUNK_TARGET_BYTES = 1024 * 1024;
const CHUNK_TARGET_BYTES = Number.isInteger(Number(process.env.SHADER_VIEWER_V2_CHUNK_TARGET_BYTES))
  && Number(process.env.SHADER_VIEWER_V2_CHUNK_TARGET_BYTES) >= 128 * 1024
  ? Number(process.env.SHADER_VIEWER_V2_CHUNK_TARGET_BYTES)
  : DEFAULT_CHUNK_TARGET_BYTES;
const DOMAIN_KINDS = ["macro", "include", "type", "value"];

function parseCliArgs(argv) {
  const result = { unityProjectRoot: ".", versionDir: "" };
  for (let i = 0; i < argv.length; i += 1) {
    const token = argv[i];
    const next = argv[i + 1];
    const consumeNext = () => {
      i += 1;
      return next;
    };
    if (token === "--unity-project-root" || token === "-UnityProjectRoot") {
      result.unityProjectRoot = consumeNext() || ".";
      continue;
    }
    if (token === "--version-dir") {
      result.versionDir = consumeNext() || "";
    }
  }
  return result;
}

function toPosix(value) {
  return String(value || "").replace(/\\/g, "/");
}

function pad2(value) {
  return String(value).padStart(2, "0");
}

function buildLocalBuildVersion(date = new Date()) {
  return `${date.getFullYear()}-${pad2(date.getMonth() + 1)}-${pad2(date.getDate())}T${pad2(date.getHours())}:${pad2(date.getMinutes())}`;
}

async function exists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

function hashString(input) {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return `h${(hash >>> 0).toString(16)}`;
}

function dedupeBy(items, keyFn) {
  const out = [];
  const seen = new Set();
  for (const item of items) {
    const key = keyFn(item);
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

function symbolSortStable(a, b) {
  return a.fileId.localeCompare(b.fileId, "en", { sensitivity: "base" })
    || (a.range?.start?.line || 0) - (b.range?.start?.line || 0)
    || (a.range?.start?.col || 0) - (b.range?.start?.col || 0)
    || String(a.kind || "").localeCompare(String(b.kind || ""), "en", { sensitivity: "base" })
    || String(a.name || "").localeCompare(String(b.name || ""), "en", { sensitivity: "base" })
    || String(a.symbolId || "").localeCompare(String(b.symbolId || ""), "en", { sensitivity: "base" });
}

function referenceSortStable(a, b) {
  return String(a.symbolId || "").localeCompare(String(b.symbolId || ""), "en", { sensitivity: "base" })
    || String(a.fileId || "").localeCompare(String(b.fileId || ""), "en", { sensitivity: "base" })
    || (a.range?.start?.line || 0) - (b.range?.start?.line || 0)
    || (a.range?.start?.col || 0) - (b.range?.start?.col || 0)
    || String(a.refId || "").localeCompare(String(b.refId || ""), "en", { sensitivity: "base" });
}

function normalizeTypeName(typeName) {
  const normalized = String(typeName || "")
    .replace(/\b(in|out|inout|uniform|const|static|precise|volatile|row_major|column_major)\b/g, "")
    .replace(/\s*:\s*[A-Za-z_][A-Za-z0-9_]*(?:\s*\([^)]*\))?/g, "")
    .replace(/\s*\[[^\]]*\]/g, "")
    .replace(/[?]/g, "")
    .replace(/\s+/g, " ")
    .trim();
  if (!normalized) return null;
  const tokens = normalized.split(" ");
  return tokens[tokens.length - 1] || null;
}

function normalizeV1Symbol(symbol) {
  return {
    symbolId: symbol.symbolId,
    fileId: symbol.fileId,
    kind: symbol.kind,
    name: symbol.name,
    range: symbol.range,
    detail: symbol.detail || "",
    signature: symbol.signature || "",
    hover: symbol.hover || "",
    scopeId: symbol.scopeId || `scope:file:${symbol.fileId}`,
    containerSymbolId: symbol.containerSymbolId || null,
    overloadGroupId: symbol.kind === "function" ? `ovl:${symbol.fileId}:${symbol.name}` : symbol.overloadGroupId || null,
    signatureHash: symbol.signatureHash || (symbol.signature ? hashString(symbol.signature) : null),
    stageMask: Array.isArray(symbol.stageMask) && symbol.stageMask.length > 0 ? symbol.stageMask : ["any"],
    sourceKind: symbol.sourceKind || (symbol.fileId === "__builtin__" || symbol.builtin ? "builtin" : "user"),
    builtin: !!symbol.builtin,
  };
}

function normalizeV1Reference(reference) {
  const isDefinition = reference.isDefinition === true || reference.refKind === "definition" || reference.accessMode === "definition";
  return {
    refId: reference.refId,
    symbolId: reference.symbolId,
    fileId: reference.fileId,
    name: reference.name,
    range: reference.range,
    refKind: reference.refKind || (isDefinition ? "definition" : "read"),
    accessMode: reference.accessMode || (isDefinition ? "definition" : "read"),
    contextScopeId: reference.contextScopeId || `scope:file:${reference.fileId}`,
  };
}

function resolveDomainKind(symbol) {
  if (symbol.kind === "macro" || symbol.kind === "pragma") return "macro";
  if (symbol.kind === "include") return "include";
  if (symbol.kind === "struct" || symbol.kind === "field" || symbol.kind === "cbuffer" || symbol.kind === "type-alias") return "type";
  return "value";
}

function typeRefKindFromName(name) {
  if (/^(bool|int|uint|half|float|double|min16float|min16int|min16uint)([2-4])x([2-4])$/i.test(name)) return "matrix";
  if (/^(bool|int|uint|half|float|double|min16float|min16int|min16uint)([2-4])$/i.test(name)) return "vector";
  if (/^(bool|int|uint|half|float|double|min16float|min16int|min16uint|void)$/i.test(name)) return "primitive";
  if (/^[A-Za-z_][A-Za-z0-9_]*$/.test(name)) return "struct";
  return "unknown";
}

function buildTypeData(symbols) {
  const typeById = new Map();
  const functionReturnTypeBySymbolId = new Map();
  const ensureType = (typeName) => {
    const normalized = normalizeTypeName(typeName) || "unknown";
    const typeRefId = `type:${normalized}`;
    if (!typeById.has(typeRefId)) {
      typeById.set(typeRefId, {
        typeRefId,
        kind: typeRefKindFromName(normalized),
        name: normalized,
        elementTypeId: null,
        rows: null,
        cols: null,
        arraySize: null,
        targetTypeId: null,
      });
    }
    return typeRefId;
  };

  for (const primitive of ["unknown", "void", "bool", "int", "uint", "half", "float", "double"]) {
    ensureType(primitive);
  }

  for (const symbol of symbols) {
    if (symbol.kind === "struct") {
      const typeRefId = ensureType(symbol.name);
      typeById.set(typeRefId, { ...typeById.get(typeRefId), kind: "struct" });
      continue;
    }
    if (symbol.kind === "type-alias") {
      const typeRefId = ensureType(symbol.name);
      typeById.set(typeRefId, {
        ...typeById.get(typeRefId),
        kind: "alias",
        targetTypeId: ensureType(symbol.detail || "unknown"),
      });
      continue;
    }
    if (symbol.kind === "function") {
      const fnTypeRefId = `type:functionReturn:${symbol.symbolId}`;
      typeById.set(fnTypeRefId, {
        typeRefId: fnTypeRefId,
        kind: "functionReturn",
        name: `function-return:${symbol.name}`,
        elementTypeId: null,
        rows: null,
        cols: null,
        arraySize: null,
        targetTypeId: ensureType(symbol.detail || "unknown"),
      });
      functionReturnTypeBySymbolId.set(symbol.symbolId, fnTypeRefId);
      continue;
    }
    if (symbol.detail) {
      ensureType(symbol.detail);
    }
  }

  return {
    ensureType,
    functionReturnTypeBySymbolId,
    types: [...typeById.values()].sort((a, b) => String(a.typeRefId).localeCompare(String(b.typeRefId), "en", { sensitivity: "base" })),
  };
}

function mapBindingDeclKind(symbol) {
  if (symbol.kind === "parameter") return "param";
  if (symbol.kind === "variable") return "local";
  if (symbol.kind === "field") return "field";
  if (symbol.kind === "function") return "function";
  if (symbol.kind === "macro") return "macro";
  if (symbol.kind === "include") return "include";
  if (symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer") return "type";
  return null;
}

function buildBindingData(symbols, typeData) {
  const out = [];
  for (const symbol of symbols) {
    const declKind = mapBindingDeclKind(symbol);
    if (!declKind) continue;
    const typeRefId =
      symbol.kind === "function"
        ? (typeData.functionReturnTypeBySymbolId.get(symbol.symbolId) || typeData.ensureType(symbol.detail || "unknown"))
        : (symbol.kind === "struct" || symbol.kind === "type-alias" || symbol.kind === "cbuffer")
          ? typeData.ensureType(symbol.name)
          : typeData.ensureType(symbol.detail || "unknown");
    out.push({
      bindingId: `bind:${symbol.symbolId}`,
      fileId: symbol.fileId,
      name: symbol.name,
      scopeId: symbol.scopeId || `scope:file:${symbol.fileId}`,
      declKind,
      typeRefId,
      declRange: symbol.range,
      symbolId: symbol.symbolId,
    });
  }
  return out.sort((a, b) => String(a.bindingId).localeCompare(String(b.bindingId), "en", { sensitivity: "base" }));
}

function estimateBytes(value) {
  return Buffer.byteLength(JSON.stringify(value), "utf8");
}

function splitChunks(items, targetBytes, estimate) {
  const chunks = [];
  let active = [];
  let activeBytes = 0;
  const flush = () => {
    if (active.length === 0) return;
    chunks.push(active);
    active = [];
    activeBytes = 0;
  };
  for (const item of items) {
    const nextBytes = Math.max(16, estimate(item));
    if (active.length > 0 && activeBytes + nextBytes > targetBytes) {
      flush();
    }
    active.push(item);
    activeBytes += nextBytes;
  }
  flush();
  if (chunks.length === 0) chunks.push([]);
  return chunks;
}

function buildDomainChunkPlan(versionDir, domain, symbols, references) {
  const symbolIdSet = new Set(symbols.map((symbol) => symbol.symbolId));
  const refsBySymbolId = new Map();
  for (const ref of references) {
    if (!symbolIdSet.has(ref.symbolId)) continue;
    const list = refsBySymbolId.get(ref.symbolId) || [];
    list.push(ref);
    refsBySymbolId.set(ref.symbolId, list);
  }
  const units = symbols.map((symbol) => {
    const refs = (refsBySymbolId.get(symbol.symbolId) || []).sort(referenceSortStable);
    return {
      symbol,
      refs,
      bytes: estimateBytes(symbol) + refs.reduce((sum, ref) => sum + estimateBytes(ref), 0) + 24,
    };
  });
  const chunks = splitChunks(units, CHUNK_TARGET_BYTES, (unit) => unit.bytes);
  return chunks.map((chunkUnits, index) => {
    const chunkKey = `${domain}-${String(index).padStart(4, "0")}`;
    return {
      chunkKey,
      pathRel: `/${toPosix(path.join("generated", versionDir, "viewer-v2", "domains", `${chunkKey}.json`))}`,
      symbols: chunkUnits.map((unit) => unit.symbol),
      references: chunkUnits.flatMap((unit) => unit.refs),
    };
  });
}

async function clearFiles(targetDir, matcher) {
  let entries = [];
  try {
    entries = await fs.readdir(targetDir, { withFileTypes: true });
  } catch {
    return;
  }
  for (const entry of entries) {
    if (!entry.isFile() || !matcher(entry.name)) continue;
    // eslint-disable-next-line no-await-in-loop
    await fs.unlink(path.join(targetDir, entry.name));
  }
}

async function listVersionDirs(generatedRoot, requestedVersionDir) {
  if (requestedVersionDir) return [requestedVersionDir];
  let entries = [];
  try {
    entries = await fs.readdir(generatedRoot, { withFileTypes: true });
  } catch {
    return [];
  }
  const out = [];
  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    if (!/^urp-[^/]+$/i.test(entry.name)) continue;
    const v1ManifestPath = path.join(generatedRoot, entry.name, "viewer", "manifest.json");
    // eslint-disable-next-line no-await-in-loop
    if (await exists(v1ManifestPath)) out.push(entry.name);
  }
  return out.sort((a, b) => a.localeCompare(b, "en", { numeric: true, sensitivity: "base" }));
}

async function loadAllV1Symbols(viewerV1Root, manifest) {
  const symbolIndexPath = manifest.symbolIndexPath
    ? path.join(viewerV1Root, path.basename(path.dirname(manifest.symbolIndexPath)), path.basename(manifest.symbolIndexPath))
    : path.join(viewerV1Root, "symbols", "symbol-index.json");
  let chunkEntries = [];
  if (await exists(symbolIndexPath)) {
    const index = JSON.parse(await fs.readFile(symbolIndexPath, "utf8"));
    chunkEntries = Array.isArray(index.chunks) ? index.chunks : [];
  } else {
    chunkEntries = manifest.symbolChunks || [];
  }
  const symbols = [];
  const references = [];
  for (const entry of chunkEntries) {
    const rel = String(entry.path || "").replace(/^\/+/, "");
    const chunkPath = path.join(path.resolve(viewerV1Root, "..", "..", ".."), rel);
    if (!(await exists(chunkPath))) continue;
    // eslint-disable-next-line no-await-in-loop
    const chunk = JSON.parse(await fs.readFile(chunkPath, "utf8"));
    if (Array.isArray(chunk.symbols)) symbols.push(...chunk.symbols);
    if (Array.isArray(chunk.references)) references.push(...chunk.references);
  }
  return { symbols, references };
}

async function generateVersion({ repoRoot, unityProjectRoot, generatedRoot, versionDir }) {
  const viewerV1Root = path.join(generatedRoot, versionDir, "viewer");
  const v1ManifestPath = path.join(viewerV1Root, "manifest.json");
  if (!(await exists(v1ManifestPath))) return { ok: false, reason: "missing v1 manifest" };

  const v1Manifest = JSON.parse(await fs.readFile(v1ManifestPath, "utf8"));
  const v2Root = path.join(generatedRoot, versionDir, "viewer-v2");
  const v2FilesRoot = path.join(v2Root, "files");
  const v2DomainsRoot = path.join(v2Root, "domains");
  const v2TypesRoot = path.join(v2Root, "types");
  const v2BindingsRoot = path.join(v2Root, "bindings");
  await fs.mkdir(v2FilesRoot, { recursive: true });
  await fs.mkdir(v2DomainsRoot, { recursive: true });
  await fs.mkdir(v2TypesRoot, { recursive: true });
  await fs.mkdir(v2BindingsRoot, { recursive: true });
  await clearFiles(v2DomainsRoot, (name) => /-index\.json$|-\d+\.json$/i.test(name));
  await clearFiles(v2TypesRoot, (name) => /^type-table-(index|\d+)\.json$/i.test(name));
  await clearFiles(v2BindingsRoot, (name) => /^binding-table-(index|\d+)\.json$/i.test(name));
  await clearFiles(path.join(v2Root, "symbols"), (name) => /^symbol-(index|\d+)\.json$/i.test(name));

  const catalogPath = await collectUnityLanguageCatalog({ repoRoot, unityProjectRoot, versionDir });
  const catalogRel = `/${toPosix(path.relative(path.join(repoRoot, "book", "public"), catalogPath))}`;

  const loaded = await loadAllV1Symbols(viewerV1Root, v1Manifest);
  const symbols = dedupeBy(loaded.symbols.map(normalizeV1Symbol), (item) => item.symbolId).sort(symbolSortStable);
  const references = dedupeBy(loaded.references.map(normalizeV1Reference), (item) => item.refId).sort(referenceSortStable);

  const fileEntries = [];
  for (const file of v1Manifest.files || []) {
    const v1FilePath = path.join(viewerV1Root, "files", `${file.fileKey}.json`);
    if (!(await exists(v1FilePath))) continue;
    // eslint-disable-next-line no-await-in-loop
    const filePayload = JSON.parse(await fs.readFile(v1FilePath, "utf8"));
    const source = String(filePayload.source || "");
    const lines = source.replace(/\r\n/g, "\n").split("\n");
    const embeddedBlocks = Array.isArray(filePayload.embeddedBlocks)
      ? filePayload.embeddedBlocks.map((block) => ({
        blockId: block.blockId,
        kind: "embedded-hlsl",
        hostStartLine: block.hostRange?.start?.line || block.contentStartLine || 1,
        hostEndLine: block.hostRange?.end?.line || block.contentEndLine || lines.length,
        contentStartLine: block.contentStartLine || 1,
        contentEndLine: block.contentEndLine || lines.length,
        startKeyword: block.startKeyword || "HLSLPROGRAM",
        endKeyword: block.endKeyword || "ENDHLSL",
      }))
      : [];
    const sourceMap = embeddedBlocks.map((block) => ({
      blockId: block.blockId,
      embeddedStartLine: block.contentStartLine,
      hostStartLine: block.contentStartLine,
    }));
    const tokenContexts =
      file.language === "shaderlab"
        ? [
          { startLine: 1, endLine: lines.length, languageContext: "shaderlab", blockId: null },
          ...embeddedBlocks.map((block) => ({
            startLine: block.contentStartLine,
            endLine: block.contentEndLine,
            languageContext: "embedded-hlsl",
            blockId: block.blockId,
          })),
        ]
        : [{ startLine: 1, endLine: lines.length, languageContext: "hlsl", blockId: null }];
    const localScopes = [{
      scopeId: `scope:file:${file.fileId}`,
      fileId: file.fileId,
      parentScopeId: null,
      startLine: 1,
      endLine: Math.max(1, lines.length),
      kind: "file",
    }];
    const symbolIds = symbols.filter((symbol) => symbol.fileId === file.fileId).map((symbol) => symbol.symbolId);
    const payload = {
      schemaVersion: SCHEMA_VERSION,
      generatedAt: new Date().toISOString(),
      versionDir,
      fileId: file.fileId,
      fileKey: file.fileKey,
      routePath: file.routePath,
      language: file.language,
      lineCount: file.lineCount,
      source,
      blockMap: embeddedBlocks,
      sourceMap,
      localScopes,
      tokenContexts,
      symbolIds,
    };
    const outputPath = path.join(v2FilesRoot, `${file.fileKey}.json`);
    // eslint-disable-next-line no-await-in-loop
    await fs.writeFile(outputPath, `${JSON.stringify(payload, null, 2)}\n`, "utf8");
    fileEntries.push({
      fileId: file.fileId,
      fileKey: file.fileKey,
      routePath: file.routePath,
      language: file.language,
      lineCount: file.lineCount,
      symbolCount: symbolIds.length,
      outlineCount: Array.isArray(filePayload.outline) ? filePayload.outline.length : 0,
      includesCount: Array.isArray(filePayload.includes) ? filePayload.includes.length : 0,
      filePath: `/${toPosix(path.join("generated", versionDir, "viewer-v2", "files", `${file.fileKey}.json`))}`,
    });
  }

  const typeData = buildTypeData(symbols);
  const bindings = buildBindingData(symbols, typeData);
  const symbolsByDomain = { macro: [], include: [], type: [], value: [] };
  for (const symbol of symbols) symbolsByDomain[resolveDomainKind(symbol)].push(symbol);
  const symbolIdDomain = new Map();
  for (const domain of DOMAIN_KINDS) {
    for (const symbol of symbolsByDomain[domain]) symbolIdDomain.set(symbol.symbolId, domain);
  }
  const referencesByDomain = { macro: [], include: [], type: [], value: [] };
  for (const ref of references) {
    const domain = symbolIdDomain.get(ref.symbolId);
    if (domain) referencesByDomain[domain].push(ref);
  }

  const generatedAt = new Date().toISOString();
  const buildVersion = buildLocalBuildVersion();
  const domainIndexPaths = {};
  let totalChunks = 0;

  for (const domain of DOMAIN_KINDS) {
    const plan = buildDomainChunkPlan(versionDir, domain, symbolsByDomain[domain], referencesByDomain[domain]);
    const chunkEntries = [];
    for (const chunk of plan) {
      const payload = {
        schemaVersion: SCHEMA_VERSION,
        generatedAt,
        versionDir,
        buildVersion,
        kind: "shader-viewer-domain-chunk-v3",
        domain,
        chunkKey: chunk.chunkKey,
        symbolCount: chunk.symbols.length,
        referenceCount: chunk.references.length,
        symbols: chunk.symbols,
        references: chunk.references,
      };
      const chunkPath = path.join(v2DomainsRoot, `${chunk.chunkKey}.json`);
      const serialized = `${JSON.stringify(payload, null, 2)}\n`;
      // eslint-disable-next-line no-await-in-loop
      await fs.writeFile(chunkPath, serialized, "utf8");
      chunkEntries.push({
        chunkKey: chunk.chunkKey,
        path: chunk.pathRel,
        entryCount: chunk.symbols.length + chunk.references.length,
        byteSize: Buffer.byteLength(serialized, "utf8"),
      });
    }
    const indexName = `${domain}-index.json`;
    const indexPath = path.join(v2DomainsRoot, indexName);
    const indexPayload = {
      schemaVersion: SCHEMA_VERSION,
      generatedAt,
      versionDir,
      buildVersion,
      kind: "shader-viewer-domain-index-v3",
      domain,
      symbolCount: symbolsByDomain[domain].length,
      referenceCount: referencesByDomain[domain].length,
      chunkTargetBytes: CHUNK_TARGET_BYTES,
      chunks: chunkEntries,
    };
    await fs.writeFile(indexPath, `${JSON.stringify(indexPayload, null, 2)}\n`, "utf8");
    domainIndexPaths[domain] = `/${toPosix(path.join("generated", versionDir, "viewer-v2", "domains", indexName))}`;
    totalChunks += chunkEntries.length;
  }

  const typeChunks = splitChunks(typeData.types, CHUNK_TARGET_BYTES, (item) => estimateBytes(item) + 4);
  const typeChunkEntries = [];
  for (let i = 0; i < typeChunks.length; i += 1) {
    const chunkKey = `type-table-${String(i).padStart(4, "0")}`;
    const payload = {
      schemaVersion: SCHEMA_VERSION,
      generatedAt,
      versionDir,
      buildVersion,
      kind: "shader-viewer-type-table-chunk-v3",
      chunkKey,
      typeCount: typeChunks[i].length,
      types: typeChunks[i],
    };
    const fileName = `${chunkKey}.json`;
    const chunkPath = path.join(v2TypesRoot, fileName);
    const serialized = `${JSON.stringify(payload, null, 2)}\n`;
    // eslint-disable-next-line no-await-in-loop
    await fs.writeFile(chunkPath, serialized, "utf8");
    typeChunkEntries.push({
      chunkKey,
      path: `/${toPosix(path.join("generated", versionDir, "viewer-v2", "types", fileName))}`,
      entryCount: typeChunks[i].length,
      byteSize: Buffer.byteLength(serialized, "utf8"),
    });
  }
  const typeIndexName = "type-table-index.json";
  await fs.writeFile(
    path.join(v2TypesRoot, typeIndexName),
    `${JSON.stringify({
      schemaVersion: SCHEMA_VERSION,
      generatedAt,
      versionDir,
      buildVersion,
      kind: "shader-viewer-type-table-index-v3",
      typeCount: typeData.types.length,
      chunkTargetBytes: CHUNK_TARGET_BYTES,
      chunks: typeChunkEntries,
    }, null, 2)}\n`,
    "utf8",
  );
  totalChunks += typeChunkEntries.length;

  const bindingChunks = splitChunks(bindings, CHUNK_TARGET_BYTES, (item) => estimateBytes(item) + 4);
  const bindingChunkEntries = [];
  for (let i = 0; i < bindingChunks.length; i += 1) {
    const chunkKey = `binding-table-${String(i).padStart(4, "0")}`;
    const payload = {
      schemaVersion: SCHEMA_VERSION,
      generatedAt,
      versionDir,
      buildVersion,
      kind: "shader-viewer-binding-table-chunk-v3",
      chunkKey,
      bindingCount: bindingChunks[i].length,
      bindings: bindingChunks[i],
    };
    const fileName = `${chunkKey}.json`;
    const chunkPath = path.join(v2BindingsRoot, fileName);
    const serialized = `${JSON.stringify(payload, null, 2)}\n`;
    // eslint-disable-next-line no-await-in-loop
    await fs.writeFile(chunkPath, serialized, "utf8");
    bindingChunkEntries.push({
      chunkKey,
      path: `/${toPosix(path.join("generated", versionDir, "viewer-v2", "bindings", fileName))}`,
      entryCount: bindingChunks[i].length,
      byteSize: Buffer.byteLength(serialized, "utf8"),
    });
  }
  const bindingIndexName = "binding-table-index.json";
  await fs.writeFile(
    path.join(v2BindingsRoot, bindingIndexName),
    `${JSON.stringify({
      schemaVersion: SCHEMA_VERSION,
      generatedAt,
      versionDir,
      buildVersion,
      kind: "shader-viewer-binding-table-index-v3",
      bindingCount: bindings.length,
      chunkTargetBytes: CHUNK_TARGET_BYTES,
      chunks: bindingChunkEntries,
    }, null, 2)}\n`,
    "utf8",
  );
  totalChunks += bindingChunkEntries.length;

  const manifest = {
    schemaVersion: SCHEMA_VERSION,
    generatedAt: new Date().toISOString(),
    versionDir,
    buildVersion,
    kind: "shader-viewer-index-v2",
    files: fileEntries,
    includeGraph: Array.isArray(v1Manifest.includeGraph) ? v1Manifest.includeGraph : [],
    languageCatalogPath: catalogRel,
    domainIndexPaths,
    typeTablePaths: [`/${toPosix(path.join("generated", versionDir, "viewer-v2", "types", typeIndexName))}`],
    bindingTablePaths: [`/${toPosix(path.join("generated", versionDir, "viewer-v2", "bindings", bindingIndexName))}`],
    initialFileId: fileEntries[0]?.fileId || null,
  };
  const manifestPath = path.join(v2Root, "manifest.json");
  await fs.writeFile(manifestPath, `${JSON.stringify(manifest, null, 2)}\n`, "utf8");

  return {
    ok: true,
    manifestPath,
    files: fileEntries.length,
    symbols: symbols.length,
    references: references.length,
    types: typeData.types.length,
    bindings: bindings.length,
    chunks: totalChunks,
  };
}

async function main() {
  const args = parseCliArgs(process.argv.slice(2));
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const unityProjectRoot = path.resolve(args.unityProjectRoot);
  const generatedRoot = path.join(repoRoot, "book", "public", "generated");
  const versionDirs = await listVersionDirs(generatedRoot, args.versionDir);
  if (versionDirs.length === 0) {
    process.stdout.write("[generate-shader-viewer-index-v2] skip: no version dirs\n");
    return;
  }
  for (const versionDir of versionDirs) {
    // eslint-disable-next-line no-await-in-loop
    const result = await generateVersion({ repoRoot, unityProjectRoot, generatedRoot, versionDir });
    if (!result.ok) {
      process.stdout.write(`[generate-shader-viewer-index-v2] skip ${versionDir}: ${result.reason}\n`);
      continue;
    }
    process.stdout.write(
      `[generate-shader-viewer-index-v2] wrote ${toPosix(path.relative(repoRoot, result.manifestPath))} `
      + `(files=${result.files}, symbols=${result.symbols}, refs=${result.references}, types=${result.types}, bindings=${result.bindings}, chunks=${result.chunks})\n`,
    );
  }
}

main().catch((error) => {
  process.stderr.write(`[generate-shader-viewer-index-v2] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
