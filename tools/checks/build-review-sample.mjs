#!/usr/bin/env node
// Builds a manual-review sheet (plan §2.3.3): N identifier uses sampled with a
// fixed seed from the reference shaders' pass units, each with its
// go-to-definition result and hover type. A reviewer fills the verdict column
// (정확 / 오답 / 모호 / 미해석) and the plan records the tally.
//
//   node --import ./tools/_lib/ts-register.mjs tools/checks/build-review-sample.mjs [--count 200] [--seed 1] [--out <path>]

import fs from "node:fs";
import path from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..", "..");
const core = (rel) => import(pathToFileURL(path.join(repoRoot, "src", "analysis-core", rel)).href);
const { SourceFile } = await core("text/source-file.ts");
const { createIncludeResolver } = await core("preprocess/include-resolver.ts");
const { scanShaderStructure } = await core("shaderlab/shaderlab-structure.ts");
const { preprocessUnityPass } = await core("unit/unity-pass-unit.ts");
const { parseHlsl } = await core("hlsl/parser.ts");
const { bindUnit } = await core("bind/binder.ts");
const { typeToString } = await core("types/type.ts");

const args = { count: 200, seed: 1, out: null };
for (let i = 2; i < process.argv.length; i += 1) {
  const t = process.argv[i];
  if (t === "--count") args.count = Number(process.argv[++i]);
  else if (t === "--seed") args.seed = Number(process.argv[++i]);
  else if (t === "--out") args.out = process.argv[++i];
}

const DIRS = {
  "<URP_CONFIG>": "Packages/com.unity.render-pipelines.universal-config",
  "<URP>": "Packages/com.unity.render-pipelines.universal",
  "<CORE>": "Packages/com.unity.render-pipelines.core",
};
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

// mulberry32: small deterministic PRNG
let seed = args.seed >>> 0;
const random = () => {
  seed = (seed + 0x6d2b79f5) >>> 0;
  let t = seed;
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

const SHADERS = ["Lit.shader", "SimpleLit.shader", "Unlit.shader", "ComplexLit.shader", "Terrain/TerrainLit.shader"];
const pool = [];
for (const name of SHADERS) {
  const file = load(`<URP>/Shaders/${name}`);
  const structure = scanShaderStructure(file);
  const unit = preprocessUnityPass({ file, structure, subShaderIndex: 0, passIndex: 0, platform: "d3d", stage: "fragment", keywords: [], resolveInclude, loadFile: load });
  const tokens = unit.result.tokens;
  const bound = bindUnit(parseHlsl(tokens), tokens);
  const seen = new Set();
  const push = (tokenIndex, symbolId) => {
    const t = tokens[tokenIndex];
    const loc = t.expansion ?? t;
    const key = `${loc.fileId}:${loc.start}:${t.text}`;
    if (seen.has(key) || !load(loc.fileId)) return;
    seen.add(key);
    pool.push({ shader: name, tokens, bound, tokenIndex, symbolId });
  };
  for (const o of bound.occurrences) if (o.role !== "decl") push(o.token, o.symbolId);
  for (const i of bound.unresolved) push(i, null);
}

const lineOf = (loc) => load(loc.fileId).lineOf(loc.start);
const snippet = (loc) => load(loc.fileId).lineText(lineOf(loc)).trim().replace(/\|/g, "\\|").slice(0, 90);
const picked = [];
const used = new Set();
while (picked.length < Math.min(args.count, pool.length)) {
  const index = Math.floor(random() * pool.length);
  if (used.has(index)) continue;
  used.add(index);
  picked.push(pool[index]);
}

const rows = picked.map((p, n) => {
  const t = p.tokens[p.tokenIndex];
  const useLoc = t.expansion ?? t;
  const viaMacro = t.expansion ? " (매크로 전개)" : "";
  const symbol = p.symbolId ? p.bound.symbols.get(p.symbolId) : null;
  const type = p.bound.tokenTypes.get(p.tokenIndex);
  const target = symbol
    ? `${symbol.kind} \`${symbol.location.fileId}:${lineOf(symbol.location)}\` — \`${snippet(symbol.location)}\``
    : "**미해석**";
  return `| ${n + 1} | \`${useLoc.fileId}:${lineOf(useLoc)}\`${viaMacro} — \`${snippet(useLoc)}\` | \`${t.text}\` | ${target} | ${type ? `\`${typeToString(type)}\`` : ""} |  |`;
});

const date = new Date().toISOString().slice(0, 10);
const out = args.out ?? path.join(repoRoot, "docs", "reviews", `definition-sample-${date}.md`);
const body = `# 정의 이동 표본 검토 (${date})

- 범위: ${SHADERS.join(", ")}의 첫 Pass(ForwardLit 계열), d3d, fragment, 기본 프로파일
- 표본: 식별자 사용 위치 ${picked.length}개 (전체 후보 ${pool.length}개, seed ${args.seed})
- 판정: 마지막 열에 **정확 / 오답 / 모호 / 미해석** 중 하나를 적는다. 목표(§2.3.3): 정확 ≥ 95%, 오답 ≤ 1%, 모호 ≤ 2%, hover 타입 ≥ 90%
- 재생성: \`pnpm review:sample\`

| # | 사용 위치 | 식별자 | 정의 이동 결과 | hover 타입 | 판정 |
|---|---|---|---|---|---|
${rows.join("\n")}
`;
fs.mkdirSync(path.dirname(out), { recursive: true });
fs.writeFileSync(out, body, "utf8");
process.stdout.write(`[build-review-sample] ${picked.length} rows (pool ${pool.length}) -> ${path.relative(repoRoot, out)}\n`);
