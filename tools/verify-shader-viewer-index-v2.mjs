import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";
import {
  listViewerV2VersionDirs,
  pathExists,
  toPosixPath,
} from "./_lib/viewer-v2-manifest-utils.mjs";

const DOMAIN_KINDS = ["macro", "include", "type", "value"];

function assertAbsolutePath(pathValue, label) {
  if (typeof pathValue !== "string" || !pathValue.startsWith("/")) {
    throw new Error(`invalid ${label}: ${String(pathValue)}`);
  }
}

function assertNoSyntheticRuntimeId(fieldLabel, value, versionDir) {
  const text = String(value || "").trim();
  if (!text) return;
  if (text.startsWith("sym:include-target:")) {
    throw new Error(`runtime-only synthetic symbol leaked via ${fieldLabel}: ${text} (${versionDir})`);
  }
  if (text.startsWith("include-target:")) {
    throw new Error(`runtime-only include-target key leaked via ${fieldLabel}: ${text} (${versionDir})`);
  }
  if (text.startsWith("use:")) {
    throw new Error(`runtime-only semantic use leaked via ${fieldLabel}: ${text} (${versionDir})`);
  }
  if (/^field:(?:symv2:|builtin:|sym:)/.test(text)) {
    throw new Error(`runtime-only semantic field leaked via ${fieldLabel}: ${text} (${versionDir})`);
  }
}

async function verifyChunkIndex({
  publicRoot,
  indexPathRel,
  versionDir,
  expectedKind,
  countField,
}) {
  assertAbsolutePath(indexPathRel, `index path (${versionDir})`);
  const indexPath = path.join(publicRoot, indexPathRel.replace(/^\/+/, ""));
  if (!(await pathExists(indexPath))) {
    throw new Error(`missing index: ${indexPathRel} (${versionDir})`);
  }

  const index = JSON.parse(await fs.readFile(indexPath, "utf8"));
  if (index.kind !== expectedKind) {
    throw new Error(`unexpected index kind '${index.kind}' at ${indexPathRel} (${versionDir})`);
  }
  if (!Array.isArray(index.chunks) || index.chunks.length === 0) {
    throw new Error(`empty chunk list at ${indexPathRel} (${versionDir})`);
  }

  let aggregatedCount = 0;
  const seenChunkPaths = new Set();
  for (const chunkEntry of index.chunks) {
    const chunkPathRel = String(chunkEntry.path || "");
    assertAbsolutePath(chunkPathRel, `chunk path (${versionDir})`);
    if (seenChunkPaths.has(chunkPathRel)) {
      throw new Error(`duplicated chunk path ${chunkPathRel} (${versionDir})`);
    }
    seenChunkPaths.add(chunkPathRel);
    const chunkPath = path.join(publicRoot, chunkPathRel.replace(/^\/+/, ""));
    // eslint-disable-next-line no-await-in-loop
    if (!(await pathExists(chunkPath))) throw new Error(`missing chunk ${chunkPathRel} (${versionDir})`);
    // eslint-disable-next-line no-await-in-loop
    const chunk = JSON.parse(await fs.readFile(chunkPath, "utf8"));
    if (chunk.kind !== expectedKind.replace("-index-", "-chunk-")) {
      throw new Error(`unexpected chunk kind '${chunk.kind}' at ${chunkPathRel} (${versionDir})`);
    }
    aggregatedCount += Number(chunk[countField] || 0);
  }

  const expectedCount = Number(index[countField] || 0);
  if (expectedCount !== aggregatedCount) {
    throw new Error(`count mismatch ${indexPathRel}: expected=${expectedCount} actual=${aggregatedCount} (${versionDir})`);
  }

  return {
    indexPathRel,
    chunkCount: index.chunks.length,
    entryCount: aggregatedCount,
  };
}

async function verifyDomainIndex({ publicRoot, versionDir, domain, pathRel }) {
  assertAbsolutePath(pathRel, `domain index path (${versionDir})`);
  const indexPath = path.join(publicRoot, pathRel.replace(/^\/+/, ""));
  if (!(await pathExists(indexPath))) {
    throw new Error(`missing domain index ${domain}: ${pathRel} (${versionDir})`);
  }

  const index = JSON.parse(await fs.readFile(indexPath, "utf8"));
  if (index.kind !== "shader-viewer-domain-index-v4") {
    throw new Error(`unexpected domain index kind '${index.kind}' (${versionDir})`);
  }
  if (index.domain !== domain) {
    throw new Error(`domain mismatch in ${pathRel}: expected=${domain} actual=${index.domain} (${versionDir})`);
  }
  if (!Array.isArray(index.chunks) || index.chunks.length === 0) {
    throw new Error(`empty domain chunks for ${domain} (${versionDir})`);
  }

  let symbolCount = 0;
  let referenceCount = 0;
  const symbols = [];
  const references = [];
  const seenChunkPaths = new Set();
  for (const chunkEntry of index.chunks) {
    const chunkPathRel = String(chunkEntry.path || "");
    assertAbsolutePath(chunkPathRel, `domain chunk path (${versionDir})`);
    if (seenChunkPaths.has(chunkPathRel)) {
      throw new Error(`duplicated domain chunk path ${chunkPathRel} (${versionDir})`);
    }
    seenChunkPaths.add(chunkPathRel);
    const chunkPath = path.join(publicRoot, chunkPathRel.replace(/^\/+/, ""));
    // eslint-disable-next-line no-await-in-loop
    if (!(await pathExists(chunkPath))) throw new Error(`missing domain chunk ${chunkPathRel} (${versionDir})`);
    // eslint-disable-next-line no-await-in-loop
    const chunk = JSON.parse(await fs.readFile(chunkPath, "utf8"));
    if (chunk.kind !== "shader-viewer-domain-chunk-v4") {
      throw new Error(`unexpected domain chunk kind '${chunk.kind}' at ${chunkPathRel} (${versionDir})`);
    }
    if (chunk.domain !== domain) {
      throw new Error(`domain mismatch in chunk ${chunkPathRel} (${versionDir})`);
    }
    if (!Array.isArray(chunk.symbols) || !Array.isArray(chunk.references)) {
      throw new Error(`invalid domain chunk arrays at ${chunkPathRel} (${versionDir})`);
    }
    symbolCount += chunk.symbols.length;
    referenceCount += chunk.references.length;
    symbols.push(...chunk.symbols);
    references.push(...chunk.references);
  }

  if (Number(index.symbolCount || 0) !== symbolCount) {
    throw new Error(`domain symbol count mismatch for ${domain} (${versionDir})`);
  }
  if (Number(index.referenceCount || 0) !== referenceCount) {
    throw new Error(`domain reference count mismatch for ${domain} (${versionDir})`);
  }

  return {
    chunkCount: index.chunks.length,
    symbolCount,
    referenceCount,
    symbols,
    references,
  };
}

export async function verifyVersion(generatedRoot, versionDir) {
  const root = path.join(generatedRoot, versionDir, "viewer-v2");
  const manifestPath = path.join(root, "manifest.json");
  const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
  if (manifest.schemaVersion !== "4.0") {
    throw new Error(`schemaVersion must be 4.0 (${versionDir})`);
  }
  if (!Array.isArray(manifest.files) || manifest.files.length === 0) {
    throw new Error(`no files in manifest (${versionDir})`);
  }
  assertAbsolutePath(manifest.languageCatalogPath, `languageCatalogPath (${versionDir})`);
  if (!manifest.domainIndexPaths || typeof manifest.domainIndexPaths !== "object") {
    throw new Error(`missing domainIndexPaths (${versionDir})`);
  }
  if (!Array.isArray(manifest.typeTablePaths) || manifest.typeTablePaths.length === 0) {
    throw new Error(`missing typeTablePaths (${versionDir})`);
  }
  if (!Array.isArray(manifest.bindingTablePaths) || manifest.bindingTablePaths.length === 0) {
    throw new Error(`missing bindingTablePaths (${versionDir})`);
  }

  const publicRoot = path.resolve(generatedRoot, "..");
  const catalogPath = path.join(publicRoot, manifest.languageCatalogPath.replace(/^\/+/, ""));
  if (!(await pathExists(catalogPath))) {
    throw new Error(`missing language catalog (${versionDir})`);
  }

  let totalDomainChunks = 0;
  let totalDomainSymbols = 0;
  let totalDomainReferences = 0;
  const domainPayloads = new Map();
  for (const domain of DOMAIN_KINDS) {
    const pathRel = manifest.domainIndexPaths[domain];
    // eslint-disable-next-line no-await-in-loop
    const stats = await verifyDomainIndex({
      publicRoot,
      versionDir,
      domain,
      pathRel,
    });
    domainPayloads.set(domain, stats);
    totalDomainChunks += stats.chunkCount;
    totalDomainSymbols += stats.symbolCount;
    totalDomainReferences += stats.referenceCount;
  }
  const knownSymbolIds = new Set(
    [...domainPayloads.values()].flatMap((payload) => payload.symbols || []).map((symbol) => String(symbol?.symbolId || "")).filter(Boolean),
  );

  let totalTypeChunks = 0;
  let totalTypes = 0;
  for (const typeIndexPath of manifest.typeTablePaths) {
    // eslint-disable-next-line no-await-in-loop
    const stats = await verifyChunkIndex({
      publicRoot,
      indexPathRel: typeIndexPath,
      versionDir,
      expectedKind: "shader-viewer-type-table-index-v4",
      countField: "typeCount",
    });
    totalTypeChunks += stats.chunkCount;
    totalTypes += stats.entryCount;
  }

  let totalBindingChunks = 0;
  let totalBindings = 0;
  for (const bindingIndexPath of manifest.bindingTablePaths) {
    // eslint-disable-next-line no-await-in-loop
    const stats = await verifyChunkIndex({
      publicRoot,
      indexPathRel: bindingIndexPath,
      versionDir,
      expectedKind: "shader-viewer-binding-table-index-v4",
      countField: "bindingCount",
    });
    totalBindingChunks += stats.chunkCount;
    totalBindings += stats.entryCount;
  }

  const knownTypeRefIds = new Set();
  const typeEntries = [];
  for (const typeIndexPath of manifest.typeTablePaths) {
    const indexPath = path.join(publicRoot, String(typeIndexPath || "").replace(/^\/+/, ""));
    // eslint-disable-next-line no-await-in-loop
    const index = JSON.parse(await fs.readFile(indexPath, "utf8"));
    for (const chunkEntry of index.chunks || []) {
      const chunkPath = path.join(publicRoot, String(chunkEntry.path || "").replace(/^\/+/, ""));
      // eslint-disable-next-line no-await-in-loop
      const chunk = JSON.parse(await fs.readFile(chunkPath, "utf8"));
      for (const typeRef of chunk.types || []) {
        if (typeof typeRef?.typeRefId === "string" && typeRef.typeRefId.length > 0) {
          knownTypeRefIds.add(typeRef.typeRefId);
        }
        typeEntries.push(typeRef);
      }
    }
  }

  const bindingDeclKindCounts = new Map();
  const bindingEntries = [];
  const knownBindingIds = new Set();
  for (const bindingIndexPath of manifest.bindingTablePaths) {
    const indexPath = path.join(publicRoot, String(bindingIndexPath || "").replace(/^\/+/, ""));
    // eslint-disable-next-line no-await-in-loop
    const index = JSON.parse(await fs.readFile(indexPath, "utf8"));
    for (const chunkEntry of index.chunks || []) {
      const chunkPath = path.join(publicRoot, String(chunkEntry.path || "").replace(/^\/+/, ""));
      // eslint-disable-next-line no-await-in-loop
      const chunk = JSON.parse(await fs.readFile(chunkPath, "utf8"));
      for (const binding of chunk.bindings || []) {
        bindingEntries.push(binding);
        if (typeof binding?.bindingId === "string" && binding.bindingId.length > 0) {
          knownBindingIds.add(binding.bindingId);
        }
        const declKind = String(binding?.declKind || "");
        if (declKind) {
          bindingDeclKindCounts.set(declKind, Number(bindingDeclKindCounts.get(declKind) || 0) + 1);
        }
        const typeRefId = String(binding?.typeRefId || "");
        if (typeRefId && !knownTypeRefIds.has(typeRefId)) {
          throw new Error(`binding typeRefId not found in type tables: ${typeRefId} (${versionDir})`);
        }
      }
    }
  }

  const requiredBindingKinds = ["function", "include", "macro", "type"];
  for (const required of requiredBindingKinds) {
    if (Number(bindingDeclKindCounts.get(required) || 0) <= 0) {
      throw new Error(`missing binding declKind '${required}' (${versionDir})`);
    }
  }
  if (versionDir === "urp-17.3.0") {
    for (const semanticKind of ["local", "param", "field", "global"]) {
      if (Number(bindingDeclKindCounts.get(semanticKind) || 0) <= 0) {
        throw new Error(`missing semantic binding declKind '${semanticKind}' (${versionDir})`);
      }
    }
  }

  for (const [domain, payload] of domainPayloads.entries()) {
    for (const symbol of payload.symbols || []) {
      assertNoSyntheticRuntimeId(`domain ${domain} symbolId`, symbol?.symbolId, versionDir);
      assertNoSyntheticRuntimeId(`domain ${domain} symbolKey`, symbol?.symbolKey, versionDir);
      assertNoSyntheticRuntimeId(`domain ${domain} scopeId`, symbol?.scopeId, versionDir);
      assertNoSyntheticRuntimeId(`domain ${domain} containerSymbolId`, symbol?.containerSymbolId, versionDir);
      assertNoSyntheticRuntimeId(`domain ${domain} typeRefId`, symbol?.typeRefId, versionDir);
    }
    for (const reference of payload.references || []) {
      assertNoSyntheticRuntimeId(`domain ${domain} refId`, reference?.refId, versionDir);
      assertNoSyntheticRuntimeId(`domain ${domain} symbolId`, reference?.symbolId, versionDir);
      assertNoSyntheticRuntimeId(`domain ${domain} contextScopeId`, reference?.contextScopeId, versionDir);
      assertNoSyntheticRuntimeId(`domain ${domain} resolvedSymbolId`, reference?.resolvedSymbolId, versionDir);
      assertNoSyntheticRuntimeId(`domain ${domain} callsiteId`, reference?.callsiteId, versionDir);
      const symbolId = String(reference?.symbolId || "");
      if (symbolId && !knownSymbolIds.has(symbolId)) {
        throw new Error(`reference symbolId not found in domain symbols: ${symbolId} (${versionDir})`);
      }
      const resolvedSymbolId = String(reference?.resolvedSymbolId || "");
      if (resolvedSymbolId && !knownSymbolIds.has(resolvedSymbolId)) {
        throw new Error(`reference resolvedSymbolId not found in domain symbols: ${resolvedSymbolId} (${versionDir})`);
      }
    }
  }

  for (const typeRef of typeEntries) {
    assertNoSyntheticRuntimeId("type typeRefId", typeRef?.typeRefId, versionDir);
    assertNoSyntheticRuntimeId("type elementTypeId", typeRef?.elementTypeId, versionDir);
    assertNoSyntheticRuntimeId("type targetTypeId", typeRef?.targetTypeId, versionDir);
    assertNoSyntheticRuntimeId("type sourceScopeId", typeRef?.sourceScopeId, versionDir);
  }

  for (const binding of bindingEntries) {
    assertNoSyntheticRuntimeId("binding bindingId", binding?.bindingId, versionDir);
    assertNoSyntheticRuntimeId("binding symbolId", binding?.symbolId, versionDir);
    assertNoSyntheticRuntimeId("binding scopeId", binding?.scopeId, versionDir);
    assertNoSyntheticRuntimeId("binding typeRefId", binding?.typeRefId, versionDir);
    assertNoSyntheticRuntimeId("binding containerBindingId", binding?.containerBindingId, versionDir);
    const symbolId = String(binding?.symbolId || "");
    if (symbolId && !knownSymbolIds.has(symbolId)) {
      throw new Error(`binding symbolId not found in domain symbols: ${symbolId} (${versionDir})`);
    }
    const containerBindingId = String(binding?.containerBindingId || "");
    if (containerBindingId && !knownBindingIds.has(containerBindingId)) {
      throw new Error(`binding containerBindingId not found in binding tables: ${containerBindingId} (${versionDir})`);
    }
  }

  let totalFileSymbols = 0;
  for (const file of manifest.files) {
    assertAbsolutePath(file.filePath, `filePath for ${file.fileId} (${versionDir})`);
    const payloadPath = path.join(publicRoot, file.filePath.replace(/^\/+/, ""));
    // eslint-disable-next-line no-await-in-loop
    if (!(await pathExists(payloadPath))) throw new Error(`missing file payload ${file.fileId} (${versionDir})`);
    // eslint-disable-next-line no-await-in-loop
    const payload = JSON.parse(await fs.readFile(payloadPath, "utf8"));
    if (!Array.isArray(payload.symbolIds)) {
      throw new Error(`invalid symbolIds in ${file.fileId} (${versionDir})`);
    }
    assertNoSyntheticRuntimeId(`file payload fileId ${file.fileId}`, payload.fileId, versionDir);
    for (const [index, symbolId] of payload.symbolIds.entries()) {
      assertNoSyntheticRuntimeId(`file payload ${file.fileId} symbolIds[${index}]`, symbolId, versionDir);
      if (!knownSymbolIds.has(String(symbolId || ""))) {
        throw new Error(`file payload symbolId not found in domain symbols: ${symbolId} (${versionDir})`);
      }
    }
    for (const scope of payload.localScopes || []) {
      assertNoSyntheticRuntimeId(`file payload ${file.fileId} localScope.scopeId`, scope?.scopeId, versionDir);
      assertNoSyntheticRuntimeId(`file payload ${file.fileId} localScope.parentScopeId`, scope?.parentScopeId, versionDir);
    }
    totalFileSymbols += payload.symbolIds.length;
  }

  return {
    versionDir,
    fileCount: manifest.files.length,
    domainChunks: totalDomainChunks,
    typeChunks: totalTypeChunks,
    bindingChunks: totalBindingChunks,
    symbolCount: totalDomainSymbols,
    referenceCount: totalDomainReferences,
    typeCount: totalTypes,
    bindingCount: totalBindings,
    fileSymbolLinks: totalFileSymbols,
    manifestPath,
  };
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const generatedRoot = path.join(repoRoot, "book", "public", "generated");
  const versionDirs = await listViewerV2VersionDirs(generatedRoot);
  if (versionDirs.length === 0) {
    process.stdout.write("[verify-shader-viewer-index-v2] skip: no viewer-v2 manifests\n");
    return;
  }

  for (const versionDir of versionDirs) {
    // eslint-disable-next-line no-await-in-loop
    const result = await verifyVersion(generatedRoot, versionDir);
    process.stdout.write(
      `[verify-shader-viewer-index-v2] ok version=${result.versionDir} files=${result.fileCount} `
      + `domainChunks=${result.domainChunks} typeChunks=${result.typeChunks} bindingChunks=${result.bindingChunks} `
      + `symbols=${result.symbolCount} refs=${result.referenceCount} types=${result.typeCount} bindings=${result.bindingCount} `
      + `symbolLinks=${result.fileSymbolLinks} path=${toPosixPath(path.relative(repoRoot, result.manifestPath))}\n`,
    );
  }
}

function isDirectExecution() {
  const entryPath = process.argv[1];
  if (!entryPath) return false;
  try {
    return path.resolve(entryPath) === fileURLToPath(import.meta.url);
  } catch {
    return false;
  }
}

if (isDirectExecution()) {
  main().catch((error) => {
    process.stderr.write(`[verify-shader-viewer-index-v2] error: ${String(error?.stack ?? error)}\n`);
    process.exitCode = 1;
  });
}
