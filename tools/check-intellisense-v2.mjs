import fs from "node:fs/promises";
import path from "node:path";
import { fileURLToPath } from "node:url";

const DOMAIN_KINDS = ["macro", "include", "type", "value"];

async function exists(targetPath) {
  try {
    await fs.access(targetPath);
    return true;
  } catch {
    return false;
  }
}

function toPosix(value) {
  return String(value || "").replace(/\\/g, "/");
}

async function listVersionDirs(generatedRoot) {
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
    const manifestPath = path.join(generatedRoot, entry.name, "viewer-v2", "manifest.json");
    // eslint-disable-next-line no-await-in-loop
    if (await exists(manifestPath)) out.push(entry.name);
  }
  return out.sort((a, b) => a.localeCompare(b, "en", { numeric: true, sensitivity: "base" }));
}

function assert(condition, message) {
  if (!condition) throw new Error(message);
}

async function loadDomainPayload(publicRoot, indexPathRel) {
  const indexPath = path.join(publicRoot, String(indexPathRel || "").replace(/^\/+/, ""));
  const index = JSON.parse(await fs.readFile(indexPath, "utf8"));
  const symbols = [];
  const references = [];
  for (const chunkEntry of index.chunks || []) {
    const chunkPath = path.join(publicRoot, String(chunkEntry.path || "").replace(/^\/+/, ""));
    // eslint-disable-next-line no-await-in-loop
    const chunk = JSON.parse(await fs.readFile(chunkPath, "utf8"));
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
    if (typeof value !== "string" || value.trim().length === 0) missing += 1;
  }
  return missing;
}

async function verifyRuntimeSource(repoRoot) {
  const semanticPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "resolver", "semantic-token-resolver.ts");
  const semanticScannerPath = path.join(
    repoRoot,
    "src",
    "scripts",
    "shader-viewer-v2",
    "worker",
    "resolver",
    "semantic-tokens",
    "scanner.ts",
  );
  const bootstrapPath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "bootstrap.ts");
  const queryEnginePath = path.join(repoRoot, "src", "scripts", "shader-viewer-v2", "worker", "semantic", "query-engine.ts");
  const semanticSource = await fs.readFile(semanticPath, "utf8");
  const semanticScannerSource = await fs.readFile(semanticScannerPath, "utf8");
  const bootstrapSource = await fs.readFile(bootstrapPath, "utf8");
  const queryEngineSource = await fs.readFile(queryEnginePath, "utf8");
  assert(semanticSource.includes("\"inactive\""), "semantic token resolver must expose 'inactive' modifier");
  assert(bootstrapSource.includes("\"inactive\""), "bootstrap semantic token legend must include 'inactive'");
  assert(
    semanticSource.includes("isConditionalPreprocessorLine"),
    "semantic token resolver must support conditional preprocessor macro highlighting",
  );
  assert(
    semanticSource.includes("scanDocumentTokens")
      && semanticScannerSource.includes("isConditionalPreprocessorLine")
      && semanticScannerSource.includes("fallback scan for those lines"),
    "semantic token resolver must keep fallback conditional-preprocessor token scan",
  );
  assert(
    semanticSource.includes("knownStructTypeNames"),
    "semantic token resolver must keep struct-priority type overlays",
  );
  assert(
    queryEngineSource.includes("isSymbolVisibleInIncludeTargets"),
    "query engine must use include visibility helper for symbol filtering",
  );
}

async function verifyVersion(generatedRoot, versionDir, repoRoot) {
  const manifestPath = path.join(generatedRoot, versionDir, "viewer-v2", "manifest.json");
  const manifest = JSON.parse(await fs.readFile(manifestPath, "utf8"));
  assert(manifest.schemaVersion === "4.0", `manifest schema must be 4.0 (${versionDir})`);
  for (const domain of DOMAIN_KINDS) {
    assert(manifest.domainIndexPaths?.[domain], `missing domain index path for ${domain} (${versionDir})`);
  }
  const publicRoot = path.resolve(generatedRoot, "..");

  const valueDomain = await loadDomainPayload(publicRoot, manifest.domainIndexPaths.value);
  const macroDomain = await loadDomainPayload(publicRoot, manifest.domainIndexPaths.macro);

  const valueRefKinds = collectRefKindCounts(valueDomain.references);
  const macroRefKinds = collectRefKindCounts(macroDomain.references);
  assert(Number(valueRefKinds.get("call") || 0) > 0, `value domain must contain call references (${versionDir})`);
  assert(Number(valueRefKinds.get("read") || 0) > 0, `value domain must contain read references (${versionDir})`);
  assert(Number(valueRefKinds.get("write") || 0) > 0, `value domain must contain write references (${versionDir})`);
  assert(Number(macroRefKinds.get("include") || 0) > 0 || Number(macroRefKinds.get("call") || 0) > 0, `macro domain must contain include/call references (${versionDir})`);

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

  const symbolKeyMissing = countMissing(valueDomain.symbols, "symbolKey");
  assert(symbolKeyMissing === 0, `all value-domain symbols must define symbolKey (${versionDir})`);

  const callRefs = valueDomain.references.filter((ref) => ref.refKind === "call");
  const unresolvedCallRefs = callRefs.filter((ref) => !ref.resolvedSymbolId || !ref.resolvedOverloadKey);
  assert(unresolvedCallRefs.length < callRefs.length, `call references must include resolved metadata (${versionDir})`);

  await verifyRuntimeSource(repoRoot);

  return {
    versionDir,
    symbols: valueDomain.symbols.length,
    references: valueDomain.references.length,
    calls: Number(valueRefKinds.get("call") || 0),
    reads: Number(valueRefKinds.get("read") || 0),
    writes: Number(valueRefKinds.get("write") || 0),
    overloadedNames: overloadNames.length,
    manifestPath,
  };
}

async function main() {
  const scriptDir = path.dirname(fileURLToPath(import.meta.url));
  const repoRoot = path.resolve(scriptDir, "..");
  const generatedRoot = path.join(repoRoot, "book", "public", "generated");
  const versionDirs = await listVersionDirs(generatedRoot);
  if (versionDirs.length === 0) {
    process.stdout.write("[check-intellisense-v2] skip: no viewer-v2 manifests\n");
    return;
  }

  for (const versionDir of versionDirs) {
    // eslint-disable-next-line no-await-in-loop
    const result = await verifyVersion(generatedRoot, versionDir, repoRoot);
    process.stdout.write(
      `[check-intellisense-v2] ok version=${result.versionDir} symbols=${result.symbols} refs=${result.references} `
      + `calls=${result.calls} reads=${result.reads} writes=${result.writes} overloadNames=${result.overloadedNames} `
      + `path=${toPosix(path.relative(repoRoot, result.manifestPath))}\n`,
    );
  }
}

main().catch((error) => {
  process.stderr.write(`[check-intellisense-v2] error: ${String(error?.stack ?? error)}\n`);
  process.exitCode = 1;
});
