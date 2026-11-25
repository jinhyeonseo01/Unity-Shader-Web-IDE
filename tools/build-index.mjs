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
// Profile: d3d, fragment, default keyword selection (profileMask bit 0).
//
//   node --import ./tools/_lib/ts-register.mjs tools/build-index.mjs [--out <dir>]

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
const { XREF_CHUNKS, xrefChunkOf, xrefChunkPath } = await core("index-client/chunk.ts");
const { parseKeywordGroups } = await core("profile/build-profile.ts");

const source = JSON.parse(fs.readFileSync(path.join(repoRoot, "Packages", "UNITY_PACKAGE_SOURCE.json"), "utf8"));
const urpVersion = source.packages.find((p) => p.name === "com.unity.render-pipelines.universal").version;
let outDir = path.join(repoRoot, "book", "public", "generated", "v5", `urp-${urpVersion}`);
for (let i = 2; i < process.argv.length; i += 1) if (process.argv[i] === "--out") outDir = path.resolve(process.argv[++i]);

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
          const info = keywordInfo.get(option) ?? { directives: new Set(), shaders: new Set(), sameGroup: new Set(), separate: new Set() };
          info.directives.add(group.directive);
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
const ROLE_CODE = { decl: 0, read: 1, write: 2, call: 3, type: 4, use: 5, condition: 6 };
const acc = new Map(); // fileId -> accumulator
const accFor = (fileId) => {
  if (!acc.has(fileId)) acc.set(fileId, { symbols: new Map(), refs: [], refIndex: new Map(), occurrences: new Map(), macroOccurrences: new Map(), inactive: null });
  return acc.get(fileId);
};
const accumulate = (fileId, services) => {
  const file = load(fileId);
  const a = accFor(fileId);
  const refOf = (id) => {
    if (!a.refIndex.has(id)) {
      a.refIndex.set(id, a.refs.length);
      a.refs.push(id);
    }
    return a.refIndex.get(id);
  };
  const { tokens, inactiveRanges } = services.unit.result;
  const { bound, macros } = services.unit;
  for (const s of bound.symbols.values()) {
    if (s.location.fileId !== fileId || a.symbols.has(s.id)) continue;
    const p = file.positionOf(s.location.start);
    const sig = s.params ? `(${s.params.types.map(typeToString).join(", ")})` : null;
    a.symbols.set(s.id, [s.id, s.kind, s.name, p.line, p.col, s.location.end - s.location.start, typeToString(s.type), sig, s.container]);
  }
  for (const o of bound.occurrences) {
    const t = tokens[o.token];
    if (t.fileId !== fileId || a.occurrences.has(t.start)) continue;
    const p = file.positionOf(t.start);
    a.occurrences.set(t.start, [p.line, p.col, t.end - t.start, refOf(o.symbolId), ROLE_CODE[o.role]]);
  }
  for (const o of macros.occurrences) {
    if (o.location.fileId !== fileId || !o.symbolId || a.macroOccurrences.has(o.location.start)) continue;
    const p = file.positionOf(o.location.start);
    a.macroOccurrences.set(o.location.start, [p.line, p.col, o.location.end - o.location.start, refOf(o.symbolId), ROLE_CODE[o.role]]);
    const def = macros.symbols.get(o.symbolId);
    if (o.role === "decl" && def) a.symbols.set(def.id, [def.id, "macro", def.name, p.line, p.col, o.location.end - o.location.start, null, def.functionLike ? "(...)" : null, null]);
  }
  if (!fileId.endsWith(".shader") && a.inactive === null) a.inactive = (inactiveRanges.get(fileId) ?? []).map((r) => [r.startLine, r.endLine]);
};

let analyzedUnits = 0;
for (const p of passList) {
  const files = filesByUnit.get(p.key);
  if (!files) continue;
  const unit = preprocessUnityPass({ file: load(p.shaderFileId), structure: p.structure, subShaderIndex: p.host.subShaderIndex, passIndex: p.host.passIndex, platform: "d3d", stage: "fragment", keywords: [], resolveInclude, loadFile: load });
  const services = UnitServices.analyze(unit.result);
  analyzedUnits += 1;
  for (const fileId of files) accumulate(fileId, services);
}
for (const fileId of fileIds) {
  if (contextOf.get(fileId).kind !== "standalone") continue;
  const result = preprocess({
    segments: [{ file: load(fileId) }],
    predefined: { ...UNITY_PLATFORM_DEFINES.d3d, ...UNITY_STAGE_DEFINES.fragment, SHADER_TARGET: "45" },
    resolveInclude,
    loadFile: load,
  });
  accumulate(fileId, UnitServices.analyze(result));
}

// ---- write ----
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
for (const fileId of fileIds) {
  const a = accFor(fileId);
  const occurrences = [...a.occurrences.values()].sort(byPos);
  const macroOccurrences = [...a.macroOccurrences.values()].sort(byPos);
  for (const list of [occurrences, macroOccurrences]) {
    for (const [line, col, , ref, role] of list) {
      const id = a.refs[ref];
      const entries = xref.get(id) ?? [];
      entries.push([fileIndex.get(fileId), line, col, role]);
      xref.set(id, entries);
    }
  }
  const symbols = [...a.symbols.values()].sort((x, y) => x[3] - y[3] || x[4] - y[4] || x[0].localeCompare(y[0]));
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
  write(`units/${key}.json`, { schema: 5, fileId, context, symbols, refs: a.refs, occurrences, macroOccurrences, inactive: a.inactive ?? [], structure });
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
  profiles: [{ bit: 0, id: "default", platform: "d3d", stage: "fragment", keywords: [] }],
  files: manifestFiles,
  includeGraph,
  xrefChunks: XREF_CHUNKS,
});

const totalBytes = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? totalBytes(path.join(dir, e.name)) : fs.statSync(path.join(dir, e.name)).size), 0);
const fileCount = (dir) => fs.readdirSync(dir, { withFileTypes: true }).reduce((n, e) => n + (e.isDirectory() ? fileCount(path.join(dir, e.name)) : 1), 0);
process.stdout.write(`[build-index] files=${fileIds.length} passUnits=${passList.length} analyzedUnits=${analyzedUnits} symbols=${manifestFiles.reduce((n, f) => n + f.symbols, 0)} occurrences=${manifestFiles.reduce((n, f) => n + f.occurrences, 0)} xrefSymbols=${xref.size} outFiles=${fileCount(outDir)} bytes=${totalBytes(outDir)} (${Date.now() - started}ms) -> ${path.relative(repoRoot, outDir)}\n`);

// The IDE reads /generated/v5/current.json to find the active index (default output only).
const defaultOut = path.join(repoRoot, "book", "public", "generated", "v5", `urp-${urpVersion}`);
if (path.resolve(outDir) === path.resolve(defaultOut)) {
  fs.writeFileSync(path.join(path.dirname(defaultOut), "current.json"), `${JSON.stringify({ schema: 5, root: `urp-${urpVersion}` })}\n`, "utf8");
}
