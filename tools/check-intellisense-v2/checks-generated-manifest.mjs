import path from "node:path";
import { listViewerV2VersionDirs, toPosixPath } from "../_lib/viewer-v2-manifest-utils.mjs";
import { assert } from "./assertions.mjs";
import { loadJson, resolveRepoPath } from "./load-sources.mjs";

const DOMAIN_KINDS = ["macro", "include", "type", "value"];

async function loadDomainPayload(repoRoot, publicRootRelative, indexPathRel) {
  const index = await loadJson(
    repoRoot,
    path.posix.join(publicRootRelative, String(indexPathRel || "").replace(/^\/+/, "")),
  );
  const symbols = [];
  const references = [];
  for (const chunkEntry of index.chunks || []) {
    const chunk = await loadJson(
      repoRoot,
      path.posix.join(publicRootRelative, String(chunkEntry.path || "").replace(/^\/+/, "")),
    );
    symbols.push(...(chunk.symbols || []));
    references.push(...(chunk.references || []));
  }
  return { index, symbols, references };
}

function collectRefKindCounts(references) {
  const counts = new Map();
  for (const ref of references) {
    const kind = String(ref?.refKind || "unknown");
    counts.set(kind, Number(counts.get(kind) || 0) + 1);
  }
  return counts;
}

function countMissing(items, fieldName) {
  let missing = 0;
  for (const item of items) {
    const value = item?.[fieldName];
    if (typeof value !== "string" || value.trim().length === 0) {
      missing += 1;
    }
  }
  return missing;
}

function isCallableSymbolKind(kind) {
  return kind === "function" || kind === "intrinsic" || kind === "macro";
}

function formatReferenceExample(reference) {
  return `${reference.name}@${reference.fileId}:${reference.range?.start?.line || 0}:${reference.range?.start?.col || 0}`;
}

export async function verifyGeneratedVersion(_generatedRoot, versionDir, repoRoot) {
  const manifestRelativePath = path.posix.join("book", "public", "generated", versionDir, "viewer-v2", "manifest.json");
  const manifest = await loadJson(repoRoot, manifestRelativePath);
  assert(manifest.schemaVersion === "4.0", `manifest schema must be 4.0 (${versionDir})`);
  for (const domain of DOMAIN_KINDS) {
    assert(manifest.domainIndexPaths?.[domain], `missing domain index path for ${domain} (${versionDir})`);
  }

  const publicRootRelative = path.posix.join("book", "public");
  const domainPayloads = Object.fromEntries(
    await Promise.all(
      DOMAIN_KINDS.map(async (domain) => [
        domain,
        await loadDomainPayload(repoRoot, publicRootRelative, manifest.domainIndexPaths[domain]),
      ]),
    ),
  );
  const valueDomain = domainPayloads.value;
  const macroDomain = domainPayloads.macro;
  const allSymbols = Object.values(domainPayloads).flatMap((domain) => domain.symbols);
  const allReferences = Object.values(domainPayloads).flatMap((domain) => domain.references);
  const symbolById = new Map(allSymbols.map((symbol) => [symbol.symbolId, symbol]));

  const valueRefKinds = collectRefKindCounts(valueDomain.references);
  const macroRefKinds = collectRefKindCounts(macroDomain.references);
  assert(Number(valueRefKinds.get("call") || 0) > 0, `value domain must contain call references (${versionDir})`);
  assert(Number(valueRefKinds.get("read") || 0) > 0, `value domain must contain read references (${versionDir})`);
  assert(Number(valueRefKinds.get("write") || 0) > 0, `value domain must contain write references (${versionDir})`);
  assert(
    Number(macroRefKinds.get("include") || 0) > 0 || Number(macroRefKinds.get("call") || 0) > 0,
    `macro domain must contain include/call references (${versionDir})`,
  );

  const functionSymbols = valueDomain.symbols.filter((symbol) => symbol.kind === "function");
  const builtinIntrinsics = valueDomain.symbols.filter(
    (symbol) => symbol.kind === "intrinsic" && symbol.fileId === "__builtin__",
  );
  assert(builtinIntrinsics.length > 0, `builtin intrinsic symbols are required (${versionDir})`);
  const overloadedByName = new Map();
  for (const symbol of functionSymbols) {
    const key = String(symbol.name || "");
    const signatures = overloadedByName.get(key) || new Set();
    signatures.add(String(symbol.signature || "").trim());
    overloadedByName.set(key, signatures);
  }
  const overloadNames = [...overloadedByName.entries()].filter(([, signatures]) => signatures.size > 1);
  assert(overloadNames.length > 0, `at least one overloaded function set is required (${versionDir})`);

  for (const domain of DOMAIN_KINDS) {
    const symbolKeyMissing = countMissing(domainPayloads[domain].symbols, "symbolKey");
    assert(symbolKeyMissing === 0, `all ${domain}-domain symbols must define symbolKey (${versionDir})`);
  }

  const callRefs = allReferences.filter((ref) => ref.refKind === "call");
  const missingTargetCallRefs = callRefs.filter((ref) => {
    const targetId = String(ref.resolvedSymbolId || ref.symbolId || "").trim();
    return !targetId || !symbolById.has(targetId);
  });
  assert(
    missingTargetCallRefs.length === 0,
    `call references must resolve to known symbols (${versionDir}) examples=${missingTargetCallRefs.slice(0, 5).map(formatReferenceExample).join(", ")}`,
  );

  const nonCallableCallRefs = [];
  const callableInvariantFailures = [];
  for (const ref of callRefs) {
    const targetId = String(ref.resolvedSymbolId || ref.symbolId || "").trim();
    const target = symbolById.get(targetId);
    if (!target) continue;
    if (!isCallableSymbolKind(target.kind)) {
      nonCallableCallRefs.push(ref);
      continue;
    }
    if (!ref.resolvedSymbolId) {
      callableInvariantFailures.push(`${formatReferenceExample(ref)} missing resolvedSymbolId`);
      continue;
    }
    if (!target.signatureHash) {
      callableInvariantFailures.push(`${formatReferenceExample(ref)} target missing signatureHash`);
      continue;
    }
    if (ref.resolvedOverloadKey !== target.signatureHash) {
      callableInvariantFailures.push(
        `${formatReferenceExample(ref)} overload=${String(ref.resolvedOverloadKey || "")} target=${target.signatureHash}`,
      );
    }
  }
  assert(
    nonCallableCallRefs.length === 0,
    `call references must not resolve to non-callable symbols (${versionDir}) examples=${nonCallableCallRefs.slice(0, 5).map(formatReferenceExample).join(", ")}`,
  );
  assert(
    callableInvariantFailures.length === 0,
    `callable call references must mirror target signatureHash (${versionDir}) examples=${callableInvariantFailures.slice(0, 5).join(", ")}`,
  );

  return {
    versionDir,
    symbols: allSymbols.length,
    references: allReferences.length,
    calls: callRefs.length,
    reads: Number(valueRefKinds.get("read") || 0),
    writes: Number(valueRefKinds.get("write") || 0),
    overloadedNames: overloadNames.length,
    manifestPath: resolveRepoPath(repoRoot, manifestRelativePath),
  };
}

export async function listGeneratedVersions(generatedRoot) {
  return listViewerV2VersionDirs(generatedRoot);
}

export function formatResultLine(repoRoot, result) {
  return `[check-intellisense-v2] ok version=${result.versionDir} symbols=${result.symbols} refs=${result.references} `
    + `calls=${result.calls} reads=${result.reads} writes=${result.writes} overloadNames=${result.overloadedNames} `
    + `path=${toPosixPath(path.relative(repoRoot, result.manifestPath))}`;
}
