import fs from "node:fs";
import path from "node:path";
import {
  DEFAULT_INCLUDERS_DEPTH,
  DEFAULT_INCLUDES_DEPTH,
  FOLDER_GROUP_LIMIT,
  buildIncludeGraph,
  closure,
  columnFiles,
  groupColumn,
  includeTree,
  includesOf,
  includersOf,
  neighborhood,
  pathsBetween,
  shaderPasses,
  type IncludeGraph,
  type ShaderStructureRow,
} from "../../../src/scripts/reference-graph/include-graph-model";
import type { ReferenceGraphManifest } from "../../../src/scripts/reference-graph/types";
import { ROW_HEIGHT, layoutNeighborhood, type GraphLayout } from "../../../src/scripts/reference-graph/neighbor-layout";
import { STRUCTURE_COLLAPSE_LIMIT, layoutStructure } from "../../../src/scripts/reference-graph/structure-layout";

// The include graph model against the committed
// Index v5 (release/index-v5): measured counts, a `.shader`'s passes, the
// preprocessing-order tree, and synthetic graphs for cycles and pass heads.

function assert(condition: unknown, message: string): asserts condition {
  if (!condition) throw new Error(message);
}

function assertEqual<T>(actual: T, expected: T, message: string): void {
  const a = JSON.stringify(actual);
  const e = JSON.stringify(expected);
  assert(a === e, `${message}: expected ${e}, got ${a}`);
}

const repoRoot = process.cwd();
const dataDir = path.join(repoRoot, "release", "index-v5", "data");
type V5Manifest = {
  files: Array<{ fileId: string; key: string; language: string }>;
  includeGraph: Array<[number, number, string, string, number, number]>;
};
const v5 = JSON.parse(fs.readFileSync(path.join(dataDir, "manifest.json"), "utf8")) as V5Manifest;

// The viewer's manifest shape (index-v5-bridge `indexIncludeGraph`, bootstrap `loadManifest`).
function viewerManifest(): ReferenceGraphManifest {
  return {
    files: v5.files.map((file) => ({
      fileId: file.fileId,
      fileKey: file.key,
      displayPath: file.fileId,
      language: file.language === "shaderlab" ? "shaderlab" : "hlsl",
    })),
    includeGraph: v5.includeGraph.map(([from, line, target, literal, col]) => ({
      sourceFileId: v5.files[from]!.fileId,
      target,
      range: { start: { line, col }, end: { line, col: col + literal.length } },
    })),
  };
}

function structureRows(fileId: string): ShaderStructureRow[] {
  const key = v5.files.find((file) => file.fileId === fileId)!.key;
  const unit = JSON.parse(fs.readFileSync(path.join(dataDir, "units", `${key}.json`), "utf8")) as {
    structure?: Array<[string, string, string, number, number, number, string | null]>;
  };
  return (unit.structure ?? [])
    .filter((row) => row[1] === "pass" || row[1] === "subshader")
    .map((row) => ({ kind: row[1] as "pass" | "subshader", name: row[2], lightMode: row[6] ?? null, line: row[3] }));
}

const URP = "<URP>/ShaderLibrary/";
const LIT = "<URP>/Shaders/Lit.shader";
const LIGHTING = `${URP}Lighting.hlsl`;
const short = (fileId: string): string => fileId.slice(fileId.lastIndexOf("/") + 1);

const started = performance.now();
const graph = buildIncludeGraph(viewerManifest());
const buildMs = performance.now() - started;

// ---- whole graph ----
{
  let links = 0;
  let implied = 0;
  for (const list of graph.includes.values()) {
    links += list.length;
    implied += list.filter((link) => link.implied).length;
  }
  assertEqual(graph.files.size, v5.files.length, "files");
  assertEqual(links, 1198, "unique include links");
  assert(implied > 0 && implied < links, `implied links: ${implied}`);
  for (const list of graph.includes.values()) {
    for (let i = 1; i < list.length; i += 1) {
      assert(list[i - 1]!.lines[0]! <= list[i]!.lines[0]!, `includes of ${list[i]!.source} are in line order`);
    }
  }
  assertEqual(includersOf(graph, "<URP>/ShaderLibrary/Core.hlsl").length, 90, "Core.hlsl includers");
}

// ---- Lit.shader closure ----
{
  const all = closure(graph, LIT, "down", false);
  const reduced = closure(graph, LIT, "down", true);
  assertEqual(all.nodes.size, 99, "Lit.shader closure files");
  assertEqual(all.links.length, 175, "Lit.shader closure links");
  assertEqual(reduced.links.length, 137, "Lit.shader closure links without implied ones");
  assertEqual(closure(graph, LIGHTING, "down", false).nodes.size - 1, 71, "Lighting.hlsl closure");
}

// ---- Lighting.hlsl: direct includes, implied links, includer folders ----
{
  assertEqual(includesOf(graph, LIGHTING).map((link) => [short(link.target), link.lines[0]]), [
    ["BRDF.hlsl", 4],
    ["Debugging3D.hlsl", 5],
    ["GlobalIllumination.hlsl", 6],
    ["RealtimeLights.hlsl", 7],
    ["AmbientOcclusion.hlsl", 8],
    ["DBuffer.hlsl", 9],
  ], "Lighting.hlsl includes");
  assertEqual(
    includesOf(graph, LIGHTING).filter((link) => !link.implied).map((link) => short(link.target)),
    ["Debugging3D.hlsl", "DBuffer.hlsl"],
    "Lighting.hlsl includes no other include brings in",
  );
  const includers = includersOf(graph, LIGHTING).map((link) => link.source);
  assertEqual(includers.length, 28, "Lighting.hlsl includers");
  const groups = groupColumn(graph, includers);
  assert(groups.every((item) => item.type === "folder"), "28 includers > limit: folder groups");
  assertEqual(groups.length, 7, "Lighting.hlsl includer folders");
  assertEqual(groups.reduce((n, item) => n + (item.type === "folder" ? item.fileIds.length : 0), 0), 28, "grouped includers");
  assertEqual(groupColumn(graph, includers.slice(0, FOLDER_GROUP_LIMIT)).length, FOLDER_GROUP_LIMIT, "limit: still files");
}

// ---- neighbourhood at the default depth ----
{
  const depth = { down: 2, up: 2 };
  const lit = neighborhood(graph, LIT, depth);
  assertEqual(lit.columns.size - 1, 31, "Lit.shader: files within 2 columns");
  assertEqual(columnFiles(graph, lit, 1).length, 15, "Lit.shader column 1");
  assertEqual(columnFiles(graph, lit, 2).length, 16, "Lit.shader column 2");
  assert(lit.links.every((link) => lit.columns.has(link.source) && lit.columns.has(link.target)), "links between visible files");

  const lighting = neighborhood(graph, LIGHTING, depth);
  const down = [...lighting.columns.values()].filter((c) => c > 0).length;
  const up = [...lighting.columns.values()].filter((c) => c < 0).length;
  assertEqual([down, up], [23, 54], "Lighting.hlsl: includes / includers within 2 columns");
  assertEqual(columnFiles(graph, lighting, 1).map(short), [
    "BRDF.hlsl", "Debugging3D.hlsl", "GlobalIllumination.hlsl", "RealtimeLights.hlsl", "AmbientOcclusion.hlsl", "DBuffer.hlsl",
  ], "Lighting.hlsl column 1 in line order");

  const one = neighborhood(graph, LIGHTING, { down: 1, up: 0 });
  assertEqual(one.hiddenDown.get(`${URP}RealtimeLights.hlsl`), 4, "RealtimeLights.hlsl: +4 (AmbientOcclusion is visible)");
  const opened = neighborhood(graph, LIGHTING, { down: 1, up: 0, expandedDown: new Set([`${URP}RealtimeLights.hlsl`]) });
  assertEqual(columnFiles(graph, opened, 2).map(short), ["Clustering.hlsl", "Input.hlsl", "Shadows.hlsl", "LightCookie.hlsl"], "opened RealtimeLights.hlsl (folder, then name)");
  assertEqual(opened.columns.get(`${URP}AmbientOcclusion.hlsl`), 1, "an opened file keeps a visible file's column");
  assertEqual(opened.hiddenDown.get(`${URP}RealtimeLights.hlsl`), undefined, "opened: no badge");
}

// ---- Lit.shader passes ----
{
  const litLines = includesOf(graph, LIT).flatMap((link) => link.lines);
  const passes = shaderPasses(structureRows(LIT), litLines);
  assertEqual(passes.map((pass) => pass.name), [
    "ForwardLit", "ShadowCaster", "GBuffer", "DepthOnly", "DepthNormals", "Meta", "Universal2D", "MotionVectors", "XRMotionVectors",
  ], "Lit.shader passes");
  assertEqual(passes.reduce((n, pass) => n + pass.lines.length, 0), litLines.length, "every include line in one pass");
  const forward = passes[0]!;
  assertEqual(forward.lines, [163, 164, 179, 180, 186, 188, 189], "ForwardLit include lines");
  const view = neighborhood(graph, LIT, { down: 1, up: 0, focusLines: new Set(forward.lines) });
  assertEqual(columnFiles(graph, view, 1).map(short), [
    "FoveatedRenderingKeywords.hlsl", "RenderingLayers.hlsl", "Fog.hlsl", "ProbeVolumeVariants.hlsl", "DOTS.hlsl", "LitInput.hlsl", "LitForwardPass.hlsl",
  ], "Lit.shader ForwardLit column 1");

  // Each pass is its own preprocessing: LitInput.hlsl is a first inclusion in every pass.
  for (const pass of passes) {
    const tree = includeTree(graph, LIT, new Set(pass.lines));
    const litInput = tree.children.get(LIT)!.find((entry) => short(entry.fileId) === "LitInput.hlsl");
    assert(litInput?.first, `${pass.name}: LitInput.hlsl first included in the pass`);
  }
}

// ---- preprocessing-order tree ----
{
  const tree = includeTree(graph, LIGHTING);
  assertEqual(tree.children.get(LIGHTING)!.map((entry) => [short(entry.fileId), entry.line, entry.first]), [
    ["BRDF.hlsl", 4, true],
    ["Debugging3D.hlsl", 5, true],
    ["GlobalIllumination.hlsl", 6, false],
    ["RealtimeLights.hlsl", 7, false],
    ["AmbientOcclusion.hlsl", 8, false],
    ["DBuffer.hlsl", 9, true],
  ], "Lighting.hlsl tree: guards make lines 6–8 empty");
  const gi = tree.children.get(LIGHTING)![2]!;
  assert(gi.firstAt.parent !== LIGHTING, "GlobalIllumination.hlsl first comes in below Debugging3D.hlsl");
  const firsts = [...tree.children.values()].flat().filter((entry) => entry.first).length;
  assertEqual(firsts, 71, "every file of the closure is first included once");
}

// ---- paths: why Random.hlsl is in Lit.shader (a 17-step chain) ----
{
  const chain = [
    LIT, "<URP>/Shaders/LitMetaPass.hlsl", `${URP}UniversalMetaPass.hlsl`, `${URP}MetaInput.hlsl`, LIGHTING,
    `${URP}Debug/Debugging3D.hlsl`, `${URP}GlobalIllumination.hlsl`, `${URP}RealtimeLights.hlsl`, `${URP}Shadows.hlsl`,
    `${URP}Core.hlsl`, `${URP}ShaderVariablesFunctions.hlsl`, `${URP}Debug/DebuggingCommon.hlsl`,
    "<CORE>/ShaderLibrary/DebugMipmapStreaming.hlsl", "<CORE>/ShaderLibrary/Debug.hlsl", "<CORE>/ShaderLibrary/Color.hlsl",
    "<CORE>/ShaderLibrary/ACES.hlsl", "<CORE>/ShaderLibrary/Common.hlsl", "<CORE>/ShaderLibrary/Random.hlsl",
  ];
  for (const reduced of [false, true]) {
    const paths = pathsBetween(graph, LIT, chain[chain.length - 1]!, reduced);
    for (const fileId of chain) assert(paths.nodes.has(fileId), `path to Random.hlsl passes ${short(fileId)}`);
    for (let i = 1; i < chain.length; i += 1) {
      assert(paths.links.some((link) => link.source === chain[i - 1] && link.target === chain[i]), `path link ${short(chain[i - 1]!)} → ${short(chain[i]!)}`);
    }
  }
  assertEqual(pathsBetween(graph, LIGHTING, LIT, false).nodes.size, 0, "no path against the include direction");
}

// ---- determinism ----
{
  const again = buildIncludeGraph(viewerManifest());
  const snapshot = (g: IncludeGraph): string => JSON.stringify({
    view: [...neighborhood(g, LIGHTING, { down: 3, up: 3 }).columns],
    tree: [...includeTree(g, LIT).children],
    implied: [...g.includes.values()].flat().filter((link) => link.implied).map((link) => `${link.source}>${link.target}`),
  });
  assertEqual(snapshot(again), snapshot(graph), "same input, same output");
}

// ---- synthetic: cycles, multiple lines, heads of shader and SubShader ----
{
  const file = (fileId: string) => ({ fileId, fileKey: fileId, displayPath: fileId, language: "hlsl" as const });
  const edge = (sourceFileId: string, target: string, line: number) => ({ sourceFileId, target, range: { start: { line, col: 1 }, end: { line, col: 2 } } });
  const g = buildIncludeGraph({
    files: ["u", "a", "b", "c", "x"].map((id) => file(`<URP>/${id}.hlsl`)),
    includeGraph: [
      edge("<URP>/u.hlsl", "<URP>/a.hlsl", 1),
      edge("<URP>/u.hlsl", "<URP>/b.hlsl", 2),
      edge("<URP>/u.hlsl", "<URP>/c.hlsl", 3),
      edge("<URP>/u.hlsl", "<URP>/c.hlsl", 9),
      edge("<URP>/a.hlsl", "<URP>/b.hlsl", 1),
      edge("<URP>/b.hlsl", "<URP>/a.hlsl", 1),
      edge("<URP>/a.hlsl", "<URP>/c.hlsl", 2),
      edge("<URP>/u.hlsl", "<URP>/missing.hlsl", 4),
    ],
  });
  const implied = (s: string, t: string) => includesOf(g, `<URP>/${s}.hlsl`).find((link) => link.target === `<URP>/${t}.hlsl`)!.implied;
  assert(!implied("u", "a") && !implied("u", "b"), "a and b include each other: neither link of u is implied");
  assert(implied("u", "c"), "u → c is implied through a");
  assertEqual(includesOf(g, "<URP>/u.hlsl").find((link) => link.target === "<URP>/c.hlsl")!.lines, [3, 9], "two lines, one link");
  assertEqual(includesOf(g, "<URP>/u.hlsl").length, 3, "a target that is not a file is dropped");
  const view = neighborhood(g, "<URP>/a.hlsl", { down: 6, up: 6 });
  assertEqual(view.columns.get("<URP>/b.hlsl"), 1, "a file on both sides keeps the includes side");

  const passes = shaderPasses([
    { kind: "subshader", name: "SubShader 0", lightMode: null, line: 10 },
    { kind: "pass", name: "A", lightMode: "UniversalForward", line: 20 },
    { kind: "pass", name: "Pass 1", lightMode: null, line: 30 },
    { kind: "subshader", name: "SubShader 1", lightMode: null, line: 40 },
    { kind: "pass", name: "C", lightMode: "C", line: 50 },
  ], [5, 12, 22, 33, 45, 55]);
  assertEqual(passes, [
    { name: "A", label: "SubShader 0 · A (UniversalForward)", subshader: 0, lines: [5, 12, 22] },
    { name: "Pass 1", label: "SubShader 0 · Pass 1", subshader: 0, lines: [5, 12, 33] },
    { name: "C", label: "SubShader 1 · C", subshader: 1, lines: [5, 45, 55] },
  ], "shader and SubShader heads come first in each pass; labels add LightMode and SubShader");
}

// ---- layouts (G2 neighbourhood, G5 structure): no two rows overlap ----
let structureMs = 0;
{
  const measure = (text: string): number => text.length * 7;
  const overlaps = (layout: GraphLayout): string[] => {
    const found: string[] = [];
    const rows = layout.rows;
    for (let i = 0; i < rows.length; i += 1) {
      for (let j = i + 1; j < rows.length; j += 1) {
        const a = rows[i]!;
        const b = rows[j]!;
        if (a.x < b.x + b.width && b.x < a.x + a.width && a.y < b.y + ROW_HEIGHT && b.y < a.y + ROW_HEIGHT) found.push(`${a.key} × ${b.key}`);
      }
    }
    return found;
  };
  for (const name of [LIT, LIGHTING, "<CORE>/ShaderLibrary/Common.hlsl", "<URP>/ShaderLibrary/Core.hlsl"]) {
    const view = neighborhood(graph, name, { down: DEFAULT_INCLUDES_DEPTH, up: DEFAULT_INCLUDERS_DEPTH });
    const layout = layoutNeighborhood(graph, view, { groupFolders: true, showImplied: true, openGroups: new Set(), fullGroups: new Set(), measure });
    assertEqual(overlaps(layout), [], `${name}: neighbourhood rows do not overlap`);
    // With folders grouped the first view stays small: at most 70 cells (three include
    // columns open Core.hlsl with 62).
    if (!name.includes("Common")) assert(layout.rows.length <= 70, `${name}: at most 70 cells at first (${layout.rows.length})`);
  }

  const options = { side: "down" as const, direction: "LR" as const, showImplied: false, groupFolders: false, openFolders: new Set<string>(), measure };
  // The first layout pays for warming up; the 16 ms budget is about the next ones.
  const lit = layoutStructure(graph, LIT, options);
  const started = performance.now();
  for (let i = 0; i < 5; i += 1) layoutStructure(graph, LIT, options);
  structureMs = (performance.now() - started) / 5;
  assertEqual([lit.subgraph.nodes.size, lit.subgraph.links.length], [99, 137], "Lit structure: 99 files, 137 links reduced");
  assertEqual(overlaps(lit), [], "Lit structure rows do not overlap");
  assertEqual(layoutStructure(graph, LIT, { ...options, showImplied: true }).subgraph.links.length, 175, "Lit structure with implied links: 175");
  const tb = layoutStructure(graph, LIT, { ...options, direction: "TB", groupFolders: true });
  assertEqual(overlaps(tb), [], "Lit structure, top to bottom with folder boxes: rows do not overlap");
  assert(tb.boxes.length > 0, "folder boxes are drawn");
  const lr = layoutStructure(graph, LIT, { ...options, groupFolders: true });
  assertEqual(overlaps(lr), [], "Lit structure, left to right with folder boxes: rows do not overlap");
  const lefts = new Map<number, Set<number>>();
  for (const row of lr.rows) lefts.set(row.column, (lefts.get(row.column) ?? new Set()).add(row.x));
  assertEqual([...lefts.values()].filter((set) => set.size > 1).length, 0, "left to right: the rows of a layer share one left edge");
  for (const box of lr.boxes) {
    const folder = box.label;
    for (const row of lr.rows) {
      if (row.kind !== "file" || !row.fileId.startsWith(`${folder}/`) || row.fileId.slice(folder.length + 1).includes("/")) continue;
      assert(row.x >= box.x && row.x + row.width <= box.x + box.width, `${row.fileId} stays inside its folder box`);
    }
  }
  const forward = layoutStructure(graph, LIT, { ...options, focusLines: new Set(shaderPasses(structureRows(LIT), includesOf(graph, LIT).flatMap((link) => link.lines))[0]!.lines) });
  assert(forward.subgraph.nodes.size < 99 && forward.subgraph.nodes.size > 10, `one Pass draws fewer files (${forward.subgraph.nodes.size})`);
  const common = layoutStructure(graph, "<CORE>/ShaderLibrary/Common.hlsl", { ...options, side: "up", groupFolders: true });
  assert(common.subgraph.nodes.size > STRUCTURE_COLLAPSE_LIMIT && common.collapsed, `Common.hlsl includers start with closed folders (${common.subgraph.nodes.size} files)`);
  assert(common.rows.length < 80, `closed folders keep the rows few (${common.rows.length})`);
}

console.log(`[check-include-graph-model] ok (build ${buildMs.toFixed(1)} ms for ${graph.files.size} files; Lit structure layout ${structureMs.toFixed(1)} ms)`);
