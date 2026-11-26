#!/usr/bin/env node
// Index v5 generator (plan §3.4, D11). Reads Packages/ only — never a previous
// output — and writes a deterministic index:
//
//   <out>/manifest.json        packages, files, include graph, profiles
//   <out>/units/<key>.json     per file: declared symbols, occurrences, macro
//                              occurrences, inactive ranges, analysis context
//   <out>/xref/<nn>.json       symbolId -> [fileIndex, line, col, role][] (32 chunks)
//   <out>/search.json          { rows: [name, kind, fileIndex, line, col, detail] } (non-local symbols)
//   <out>/keywords.json        { keywords: [name, directives[], shaderCount, exclusive[]][] }
//                              keywords declared by `#pragma multi_compile*/shader_feature*/dynamic_branch*`
//                              in any pass. `exclusive`: keywords sharing a group with it (one at a time),
//                              unless some pass declares the two in separate groups
//
// Analysis context per file: .shader -> its own pass units; header -> its
// default host pass (host bridge); header without host -> standalone;
// built-in CGIncludes (<BUILTIN>) -> link-only: listed with their source and
// include edges, never analyzed (no symbols, occurrences or search rows).
// Profiles (d3d, fragment): bit 0 = no keywords; bit k = keyword k alone
// (manifest `profiles`, keywords in name order). Each pass unit is analyzed
// with no keywords and once per keyword it declares (single toggles, plan
// §3.9 3); a unit that does not declare a keyword equals bit 0 there.
// Symbol and occurrence rows found in only some profiles carry a mask as
// their last element (`encodeProfileMask`, index-client/chunk.ts).
// Inactive ranges are those of bit 0 (a .shader: of all its passes), sorted.
//
//   node --import ./tools/_lib/ts-register.mjs tools/build-index.mjs [--out <dir>] [--parse-errors]
//
// `--parse-errors` lists where package analyses fail to parse (one line per
// place of the first error); otherwise only their count is printed.

import fs from "node:fs";
import path from "node:path";
import crypto from "node:crypto";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const core = (rel) => import(pathToFileURL(path.join(repoRoot, "src", "analysis-core", rel)).href);
const { SourceFile } = await core("text/source-file.ts");
const { createIncludeResolver, isLinkOnlyIncludeFileId, PACKAGE_SOURCE_DIRS } = await core("preprocess/include-resolver.ts");
const { preprocess } = await core("preprocess/preprocessor.ts");
const { scanShaderStructure } = await core("shaderlab/shaderlab-structure.ts");
const { shaderStructureOutline } = await core("shaderlab/shaderlab-outline.ts");
const { preprocessUnityPass, UNITY_PLATFORM_DEFINES, UNITY_STAGE_DEFINES } = await core("unit/unity-pass-unit.ts");
const { defaultHost } = await core("unit/host-bridge.ts");
const { UnitServices } = await core("services/services.ts");
const { typeToString } = await core("types/type.ts");
const { XREF_CHUNKS, xrefChunkOf, xrefChunkPath, encodeProfileMask } = await core("index-client/chunk.ts");
const { parseKeywordGroups } = await core("profile/build-profile.ts");
const { ROLE_CODE, inactiveSpanOf, inactiveSpanRow } = await core("services/file-view.ts");
const { scanMacroDeclarations, macroDeclarationTable, encodeMacroDeclarations } = await core("profile/macro-declarations.ts");

const source = JSON.parse(fs.readFileSync(path.join(repoRoot, "Packages", "UNITY_PACKAGE_SOURCE.json"), "utf8"));
const urpVersion = source.packages.find((p) => p.name === "com.unity.render-pipelines.universal").version;
let outDir = path.join(repoRoot, "book", "public", "generated", "v5", `urp-${urpVersion}`);
for (let i = 2; i < process.argv.length; i += 1) if (process.argv[i] === "--out") outDir = path.resolve(process.argv[++i]);
const listParseErrors = process.argv.includes("--parse-errors");

const DIRS = PACKAGE_SOURCE_DIRS;
const SHADER_RE = /\.(hlsl|hlsli|cginc|shader|compute)$/i;
const cache = new Map();
const load = (id) => {
  if (cache.has(id)) return cache.get(id);
  const alias = Object.keys(DIRS).find((a) => id.startsWith(`${a}/`));
  const abs = alias ? path.join(repoRoot, DIRS[alias], id.slice(alias.length + 1)) : "";
  const file = alias && fs.existsSync(abs) ? new SourceFile(id, fs.readFileSync(abs, "utf8")) : null;
  cache.set(id, file);
  return file;
};
const resolveInclude = createIncludeResolver({ exists: (id) => load(id) !== null });

const fileIds = [];
for (const [alias, dir] of Object.entries(DIRS)) {
  const walk = (abs, rel) => {
    for (const e of fs.readdirSync(abs, { withFileTypes: true }).sort((a, b) => a.name.localeCompare(b.name))) {
      const childRel = rel ? `${rel}/${e.name}` : e.name;
      if (e.isDirectory()) walk(path.join(abs, e.name), childRel);
      else if (SHADER_RE.test(e.name)) fileIds.push(`${alias}/${childRel}`);
    }
  };
  walk(path.join(repoRoot, dir), "");
}
fileIds.sort();
const fileIndex = new Map(fileIds.map((id, i) => [id, i]));
// Macro declaration sites of all package sources (plan §3.12.3): names that
// are off in a profile resolve to them. Stored for the runtime analyses.
const macroDeclarations = scanMacroDeclarations(fileIds.map((id) => load(id)).filter(Boolean));
const declarations = macroDeclarationTable(macroDeclarations);
const started = Date.now();

// ---- pass 1: which pass units include which files (preprocess only) ----
const passList = []; // { key, shaderFileId, structure, host }
const hostIndex = new Map();
const keywordInfo = new Map(); // keyword -> { directives: Set, shaders: Set, sameGroup: Set, separate: Set }
for (const shaderFileId of fileIds.filter((id) => id.endsWith(".shader"))) {
  const file = load(shaderFileId);
  const structure = scanShaderStructure(file);
  for (const sub of structure.subShaders) {
    for (const pass of sub.passes) {
      if (!pass.program) continue;
      const unit = preprocessUnityPass({ file, structure, subShaderIndex: sub.index, passIndex: pass.index, platform: "d3d", stage: "fragment", keywords: [], resolveInclude, loadFile: load });
      if (!unit) continue;
      const groupsOfPass = parseKeywordGroups(unit.result.pragmas).map((g) => ({ directive: g.directive, options: g.options.filter((o) => o !== "_") }));
      for (const group of groupsOfPass) {
        for (const option of group.options) {
          const info = keywordInfo.get(option) ?? { directives: new Set(), shaders: new Set(), sameGroup: new Set(), separate: new Set(), dynamicOnly: true };
          info.directives.add(group.directive);
          if (!group.directive.startsWith("dynamic_branch")) info.dynamicOnly = false;
          info.shaders.add(shaderFileId);
          for (const other of group.options) if (other !== option) info.sameGroup.add(other);
          for (const otherGroup of groupsOfPass) {
            if (otherGroup !== group) for (const other of otherGroup.options) if (other !== option) info.separate.add(other);
          }
          keywordInfo.set(option, info);
        }
      }
      const files = [...unit.result.files.keys()].filter((id) => fileIndex.has(id) && id !== shaderFileId);
      const host = { shaderFileId, subShaderIndex: sub.index, passIndex: pass.index, passName: pass.name, fileCount: files.length };
      passList.push({ key: `${shaderFileId}#s${sub.index}p${pass.index}`, shaderFileId, structure, host });
      for (const id of files) {
        const list = hostIndex.get(id) ?? [];
        list.push(host);
        hostIndex.set(id, list);
      }
    }
  }
}

// ---- assign every file its analysis context ----
const filesByUnit = new Map(); // pass key -> fileIds analyzed in that unit
const contextOf = new Map();
for (const fileId of fileIds) {
  if (isLinkOnlyIncludeFileId(fileId)) {
    contextOf.set(fileId, { kind: "link-only" });
    continue;
  }
  if (fileId.endsWith(".shader")) {
    const own = passList.filter((p) => p.shaderFileId === fileId);
    for (const p of own) filesByUnit.set(p.key, [...(filesByUnit.get(p.key) ?? []), fileId]);
    contextOf.set(fileId, own.length ? { kind: "own-passes", passes: own.length } : { kind: "none" });
    continue;
  }
  const host = defaultHost(hostIndex, fileId);
  if (host) {
    const key = `${host.shaderFileId}#s${host.subShaderIndex}p${host.passIndex}`;
    filesByUnit.set(key, [...(filesByUnit.get(key) ?? []), fileId]);
    contextOf.set(fileId, { kind: "host", shader: host.shaderFileId, subShader: host.subShaderIndex, pass: host.passIndex, passName: host.passName });
  } else {
    contextOf.set(fileId, { kind: "standalone" });
  }
}

// ---- pass 2: analyze each needed unit once, fold into per-file accumulators ----
const acc = new Map(); // fileId -> accumulator
const accFor = (fileId) => {
  if (!acc.has(fileId)) acc.set(fileId, { symbols: new Map(), refs: [], refIndex: new Map(), occurrences: new Map(), macroOccurrences: new Map(), inactive: null, inactiveSpans: [], analyzedBits: new Set() });
  return acc.get(fileId);
};
// Each map entry: { row, slot, found, bases }. `found`: profile bit -> order
// of the first analysis that found the row. `bases`: [toggle set, order] of
// the default analyses that found it; such a unit's result equals its default
// in every profile it does not toggle, so the row is also present there.
// Slots (symbol id, occurrence position) get one row per profile at write
// time (`resolveRows`): the one found first, as with one profile.
let analysisOrder = 0;
const mark = (map, key, slot, bit, base, makeRow) => {
  let entry = map.get(key);
  if (!entry) map.set(key, (entry = { row: makeRow(), slot, found: new Map(), bases: [] }));
  if (!entry.found.has(bit)) entry.found.set(bit, analysisOrder);
  if (bit === 0 && !entry.bases.some(([t]) => t === base)) entry.bases.push([base, analysisOrder]);
};
// `toggles`: the unit's toggled profile bits (default analysis, bit 0).
const NO_TOGGLES = new Set();
const accumulate = (fileId, services, bit = 0, toggles = NO_TOGGLES) => {
  const file = load(fileId);
  const a = accFor(fileId);
  analysisOrder += 1;
  for (const b of toggles) a.analyzedBits.add(b);
  const refOf = (id) => {
    if (!a.refIndex.has(id)) {
      a.refIndex.set(id, a.refs.length);
      a.refs.push(id);
    }
    return a.refIndex.get(id);
  };
  const { tokens, inactiveRanges, droppedArgs, files } = services.unit.result;
  const { bound, macros } = services.unit;
  for (const s of bound.symbols.values()) {
    if (s.location.fileId !== fileId) continue;
    mark(a.symbols, `${s.id}|${s.location.start}`, s.id, bit, toggles, () => {
      const p = file.positionOf(s.location.start);
      const sig = s.params ? `(${s.params.types.map(typeToString).join(", ")})` : null;
      return [s.id, s.kind, s.name, p.line, p.col, s.location.end - s.location.start, typeToString(s.type), sig, s.container];
    });
  }
  for (const o of bound.occurrences) {
    const t = tokens[o.token];
    if (t.fileId !== fileId) continue;
    mark(a.occurrences, `${t.start}|${o.symbolId}`, t.start, bit, toggles, () => {
      const p = file.positionOf(t.start);
      return [p.line, p.col, t.end - t.start, refOf(o.symbolId), ROLE_CODE[o.role]];
    });
  }
  // Macro symbol row: [id, "macro" | "keyword", name, line, col, length, keyword directive, "(...)" if function-like, null].
  const macroSymbolRow = (def, p) => [def.id, def.directive ? "keyword" : "macro", def.name, p.line, p.col, def.location.end - def.location.start, def.directive, def.functionLike ? "(...)" : null, null];
  for (const o of macros.occurrences) {
    if (o.location.fileId !== fileId || !o.symbolId) continue;
    const p = file.positionOf(o.location.start);
    // The role is part of the key: a keyword's use is `condition` where it is on and `off` elsewhere.
    mark(a.macroOccurrences, `${o.location.start}|${o.symbolId}|${o.role}`, o.location.start, bit, toggles, () => [p.line, p.col, o.location.end - o.location.start, refOf(o.symbolId), ROLE_CODE[o.role]]);
    const def = macros.symbols.get(o.symbolId);
    if (o.role === "decl" && def) mark(a.symbols, `${def.id}|${o.location.start}`, def.id, bit, toggles, () => macroSymbolRow(def, p));
    // A declaration site outside the analysis (package sources table): its
    // symbol row goes to the declaring file, present in every profile, so the
    // index answers definition and hover for it.
    if (def?.external) {
      const declaringFile = load(def.location.fileId);
      if (declaringFile) mark(accFor(def.location.fileId).symbols, `${def.id}|${def.location.start}`, def.id, 0, NO_TOGGLES, () => macroSymbolRow(def, declaringFile.positionOf(def.location.start)));
    }
  }
  // Default profile only; a .shader gets the ranges of all its passes.
  if (bit === 0) a.inactive = [...(a.inactive ?? []), ...(inactiveRanges.get(fileId) ?? []).map((r) => [r.startLine, r.endLine])];
  // Dropped macro arguments (plan §3.12.3 N1, §3.12.6), default profile only, like the ranges.
  if (bit === 0) {
    for (const d of droppedArgs) {
      if (d.fileId === fileId) a.inactiveSpans.push(inactiveSpanRow(inactiveSpanOf(file, d, (id) => files.get(id))));
    }
  }
};

// Profile bits: 0 = no keywords, then every toggleable keyword by name.
const profileKeywords = [...keywordInfo.keys()].filter((k) => !keywordInfo.get(k).dynamicOnly).sort();
const profileBit = new Map(profileKeywords.map((k, i) => [k, i + 1]));
let analyzedUnits = 0;
let profileAnalyses = 0;
// Parse errors per analysis. Package code compiles in Unity, so an error is a
// gap of the analysis: a parser or preprocessor gap, or a standalone file
// analyzed without the includes that define its types and macros. One gap can
// shift every later declaration of the unit (a workspace file including it
// loses its own symbols), so the count is printed on every build (plan §3.13).
// Grouped by the first error's place: one place is one gap.
// Pass units (.shader passes) have their full Unity context, so an error there
// is always an analyzer gap and fails the build (plan §3.13.4 PA6). Standalone
// files may lack the includes that define their names and only warn.
const parseErrors = new Map(); // "message at file:line" -> analysis labels
const passParseErrors = new Map(); // parseErrors key -> first pass unit label
const analyzeUnit = (result, label, isPassUnit = false) => {
  const services = UnitServices.analyze(result, declarations);
  const errors = services.unit.ast.errors;
  if (errors.length > 0) {
    const t = result.tokens[errors[0].token];
    const p = t ? result.files.get(t.fileId)?.positionOf(t.start) : null;
    const key = `${errors[0].message} at ${t?.fileId ?? "?"}:${p?.line ?? "?"}`;
    parseErrors.set(key, [...(parseErrors.get(key) ?? []), label]);
    if (isPassUnit && !passParseErrors.has(key)) passParseErrors.set(key, label);
  }
  return services;
};
for (const p of passList) {
  const files = filesByUnit.get(p.key);
  if (!files) continue;
  const analyzeWith = (keywords) => preprocessUnityPass({ file: load(p.shaderFileId), structure: p.structure, subShaderIndex: p.host.subShaderIndex, passIndex: p.host.passIndex, platform: "d3d", stage: "fragment", keywords, resolveInclude, loadFile: load });
  const unit = analyzeWith([]);
  const services = analyzeUnit(unit.result, `${p.key} []`, true);
  analyzedUnits += 1;
  const toggles = [...unit.facts.declaredKeywords].filter((k) => !unit.facts.dynamicKeywords.has(k) && profileBit.has(k)).sort();
  const toggleBits = new Set(toggles.map((k) => profileBit.get(k)));
  for (const fileId of files) accumulate(fileId, services, 0, toggleBits);
  for (const keyword of toggles) {
    const variant = analyzeUnit(analyzeWith([keyword]).result, `${p.key} [${keyword}]`, true);
    profileAnalyses += 1;
    for (const fileId of files) accumulate(fileId, variant, profileBit.get(keyword));
  }
}
// Standalone files (.compute, .hlsl no pass includes): no keywords, then once
// per keyword the file's units declare (not dynamic_branch), each defined as
// `#define K 1` like the runtime analyzer (WorkspaceAnalyzer).
for (const fileId of fileIds) {
  if (contextOf.get(fileId).kind !== "standalone") continue;
  const analyzeWith = (keywords) => preprocess({
    segments: [{ file: load(fileId) }],
    predefined: { ...UNITY_PLATFORM_DEFINES.d3d, ...UNITY_STAGE_DEFINES.fragment, SHADER_TARGET: "45", ...Object.fromEntries(keywords.map((k) => [k, "1"])) },
    resolveInclude,
    loadFile: load,
  });
  const result = analyzeWith([]);
  const toggles = [...new Set(parseKeywordGroups(result.pragmas)
    .filter((g) => !g.directive.startsWith("dynamic_branch"))
    .flatMap((g) => g.options.filter((o) => o !== "_" && profileBit.has(o))))].sort();
  accumulate(fileId, analyzeUnit(result, `${fileId} []`), 0, new Set(toggles.map((k) => profileBit.get(k))));
  for (const keyword of toggles) {
    accumulate(fileId, analyzeUnit(analyzeWith([keyword]), `${fileId} [${keyword}]`), profileBit.get(keyword));
    profileAnalyses += 1;
  }
}

// ---- write ----
// Unique [startLine, endLine] pairs in line order.
const sortedSpans = (spans) => [...new Map(spans.map((r) => [r.slice(0, 4).join(":"), r])).values()]
  .sort((x, y) => x[0] - y[0] || x[1] - y[1] || x[2] - y[2] || x[3] - y[3]);
const sortedRanges = (ranges) => [...new Map(ranges.map((r) => [`${r[0]}:${r[1]}`, r])).values()].sort((x, y) => x[0] - y[0] || x[1] - y[1]);
const xref = new Map(); // symbolId -> entries
const searchRows = []; // [name, kind, fileIndex (manifest order), line, col, detail]
const searchDetail = ([, kind, name, , , , type, sig]) =>
  kind === "function" ? `${type} ${name}${sig ?? "()"}`
    : kind === "macro" ? `#define ${name}${sig ?? ""}`
      : kind === "struct" || kind === "cbuffer" ? `${kind} ${name}`
        : `${type ?? ""} ${name}`.trim();
const manifestFiles = [];
// Static include graph: every #include / #include_with_pragmas line of a file
// (active or not in the default profile), resolved with the same rules as the
// preprocessor. Edge: [fromFileIndex, line, targetFileId, literal, col, withPragmas].
const INCLUDE_LINE_RE = /^\s*#\s*(include_with_pragmas|include)\s*([<"])([^">]+)[">]/;
const staticIncludes = (fileId) => {
  const file = load(fileId);
  const edges = [];
  for (let line = 1; line <= file.lineCount; line += 1) {
    const text = file.lineText(line);
    const m = INCLUDE_LINE_RE.exec(text);
    if (!m) continue;
    const target = resolveInclude(m[3], fileId, m[2] === "<");
    if (!target || !fileIndex.has(target)) continue;
    edges.push([fileIndex.get(fileId), line, target, m[3], text.indexOf(m[3]) + 1, m[1] === "include_with_pragmas" ? 1 : 0]);
  }
  return edges;
};
const includeGraph = [];
const write = (rel, data) => {
  const abs = path.join(outDir, rel);
  fs.mkdirSync(path.dirname(abs), { recursive: true });
  fs.writeFileSync(abs, `${JSON.stringify(data)}\n`, "utf8");
};
fs.rmSync(outDir, { recursive: true, force: true });
const byPos = (x, y) => x[0] - y[0] || x[1] - y[1];
// Mask suffix of a row present in `bits` among the file's analyzed profiles
// (profiles a unit did not analyze equal bit 0). Null = present in all.
// Rows of one accumulator map with their masks. Per profile, the row found
// first (analysis order, then map order) wins its slot.
let variantRows = 0;
const foundIn = (e, b) => {
  let order = e.found.get(b) ?? Infinity;
  if (b !== 0) for (const [t, o] of e.bases) if (!t.has(b) && o < order) order = o;
  return order;
};
const resolveRows = (map, fileBits) => {
  const finals = new Map(); // entry -> Set<bit>
  for (const b of [0, ...[...fileBits].sort((x, y) => x - y)]) {
    const winners = new Map(); // slot -> [entry, order]
    for (const e of map.values()) {
      const order = foundIn(e, b);
      if (order === Infinity) continue;
      const w = winners.get(e.slot);
      if (!w || order < w[1]) winners.set(e.slot, [e, order]);
    }
    for (const [e] of winners.values()) {
      if (!finals.has(e)) finals.set(e, new Set());
      finals.get(e).add(b);
    }
  }
  return [...finals].map(([e, bits]) => {
    const mask = encodeProfileMask(bits, fileBits);
    if (mask) variantRows += 1;
    return mask ? [...e.row, mask] : e.row;
  });
};
for (const fileId of fileIds) {
  const a = accFor(fileId);
  const occurrences = resolveRows(a.occurrences, a.analyzedBits).sort(byPos);
  const macroOccurrences = resolveRows(a.macroOccurrences, a.analyzedBits).sort(byPos);
  for (const list of [occurrences, macroOccurrences]) {
    for (const [line, col, , ref, role, mask] of list) {
      const id = a.refs[ref];
      const entries = xref.get(id) ?? [];
      entries.push(mask ? [fileIndex.get(fileId), line, col, role, mask] : [fileIndex.get(fileId), line, col, role]);
      xref.set(id, entries);
    }
  }
  const symbols = resolveRows(a.symbols, a.analyzedBits).sort((x, y) => x[3] - y[3] || x[4] - y[4] || x[0].localeCompare(y[0]));
  for (const s of symbols) {
    if (s[1] === "parameter" || s[0].includes("@")) continue; // locals are not searchable
    searchRows.push([s[2], s[1], fileIndex.get(fileId), s[3], s[4], searchDetail(s)]);
  }
  includeGraph.push(...staticIncludes(fileId));
  const context = contextOf.get(fileId);
  const key = Buffer.from(fileId, "utf8").toString("base64url");
  // .shader files: SubShader / Pass entries for the outline ([symbolId, kind, name, line, col, length])
  const structure = fileId.endsWith(".shader")
    ? shaderStructureOutline(load(fileId)).map((r) => [r.symbolId, r.kind, r.name, r.line, r.col, r.length])
    : undefined;
  write(`units/${key}.json`, { schema: 5, fileId, context, symbols, refs: a.refs, occurrences, macroOccurrences, inactive: sortedRanges(a.inactive ?? []), ...(a.inactiveSpans.length ? { inactiveSpans: sortedSpans(a.inactiveSpans) } : {}), structure });
  // raw source text, fetched by the workspace analysis worker for includes
  fs.mkdirSync(path.join(outDir, "sources"), { recursive: true });
  fs.writeFileSync(path.join(outDir, "sources", `${key}.txt`), load(fileId).text, "utf8");
  const file = load(fileId);
  manifestFiles.push({
    fileId,
    key,
    language: fileId.endsWith(".shader") ? "shaderlab" : "hlsl",
    lineCount: file.lineCount,
    sha1: crypto.createHash("sha1").update(file.text).digest("hex").slice(0, 16),
    symbols: symbols.length,
    occurrences: occurrences.length + macroOccurrences.length,
    context: context.kind,
  });
}
includeGraph.sort((x, y) => x[0] - y[0] || x[1] - y[1] || String(x[2]).localeCompare(String(y[2])));

const chunks = Array.from({ length: XREF_CHUNKS }, () => ({}));
for (const id of [...xref.keys()].sort()) {
  const n = xrefChunkOf(id);
  chunks[n][id] = xref.get(id);
}
chunks.forEach((chunk, n) => write(xrefChunkPath(n), chunk));
searchRows.sort((x, y) => (x[0] < y[0] ? -1 : x[0] > y[0] ? 1 : 0) || x[2] - y[2] || x[3] - y[3] || x[4] - y[4]);
write("search.json", { schema: 5, rows: searchRows });
write("macro-declarations.json", { schema: 5, ...encodeMacroDeclarations(macroDeclarations) });
write("keywords.json", {
  schema: 5,
  keywords: [...keywordInfo.keys()].sort().map((name) => {
    const info = keywordInfo.get(name);
    const exclusive = [...info.sameGroup].filter((other) => !info.separate.has(other)).sort();
    return [name, [...info.directives].sort(), info.shaders.size, exclusive];
  }),
});
write("manifest.json", {
  schema: 5,
  packages: source.packages.map((p) => ({ name: p.name, version: p.version, sha1: p.sha1 })),
  editorVersion: source.editorVersion,
  profiles: [
    { bit: 0, id: "default", platform: "d3d", stage: "fragment", keywords: [] },
    ...profileKeywords.map((k, i) => ({ bit: i + 1, id: k, platform: "d3d", stage: "fragment", keywords: [k] })),
  ],
  files: manifestFiles,
  includeGraph,
  xrefChunks: XREF_CHUNKS,
});

const totalBytes = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? totalBytes(path.join(dir, e.name)) : fs.statSync(path.join(dir, e.name)).size), 0);
const fileCount = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? fileCount(path.join(dir, e.name)) : 1), 0);
if (parseErrors.size > 0) {
  const total = [...parseErrors.values()].reduce((n, labels) => n + labels.length, 0);
  const shown = listParseErrors ? [...parseErrors].map(([place, labels]) => `  ${place} (${labels.length} analyses, e.g. ${labels[0]})\n`).join("") : "";
  process.stderr.write(`[build-index] warning: parse errors in ${total} analyses, ${parseErrors.size} places${listParseErrors ? ":" : " (--parse-errors lists them)"}\n${shown}`);
}
if (passParseErrors.size > 0) {
  const places = [...passParseErrors].map(([place, label]) => `  ${place} (e.g. ${label})\n`).join("");
  process.stderr.write(`[build-index] error: parse errors in pass units (a .shader pass has its full Unity context, so each is an analyzer gap):\n${places}`);
  process.exit(1);
}
process.stdout.write(`[build-index] files=${fileIds.length} passUnits=${passList.length} analyzedUnits=${analyzedUnits} profiles=${profileKeywords.length + 1} profileAnalyses=${profileAnalyses} variantRows=${variantRows} symbols=${manifestFiles.reduce((n, f) => n + f.symbols, 0)} occurrences=${manifestFiles.reduce((n, f) => n + f.occurrences, 0)} xrefSymbols=${xref.size} outFiles=${fileCount(outDir)} bytes=${totalBytes(outDir)} (${Date.now() - started}ms) -> ${path.relative(repoRoot, outDir)}\n`);

// The IDE reads /generated/v5/current.json to find the active index (default output only).
const defaultOut = path.join(repoRoot, "book", "public", "generated", "v5", `urp-${urpVersion}`);
if (path.resolve(outDir) === path.resolve(defaultOut)) {
  fs.writeFileSync(path.join(path.dirname(defaultOut), "current.json"), `${JSON.stringify({ schema: 5, root: `urp-${urpVersion}` })}\n`, "utf8");
}
