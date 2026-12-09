// Whole-structure view (plan §4.2 B, §4.5): every file the focus reaches on one side, laid out
// in layers by dagre (network-simplex ranks, barycenter ordering, Brandes–Köpf coordinates),
// left to right or top to bottom. Implied includes are left out unless asked for. Folders are
// boxes around their files (dagre clusters, the name on the top edge); past
// STRUCTURE_COLLAPSE_LIMIT files the folders start closed.
// Loaded on demand: dagre stays out of the neighbourhood view's chunk.

import dagre from "@dagrejs/dagre";
import {
  closure,
  includesOf,
  type IncludeGraph,
  type IncludeLink,
  type Subgraph,
} from "./include-graph-model";
import { ROW_HEIGHT, type GraphLayout, type LayoutBox, type LayoutEdge, type LayoutRow } from "./neighbor-layout";

/** Files above which folders are drawn closed (one row each) until opened. */
export const STRUCTURE_COLLAPSE_LIMIT = 150;
const MIN_ROW_WIDTH = 140;
const MAX_ROW_WIDTH = 260;
const ROW_CHROME = 46;

export type StructureOptions = {
  side: "down" | "up";
  direction: "LR" | "TB";
  showImplied: boolean;
  groupFolders: boolean;
  /** Include lines of the focus to follow (one Pass of a `.shader`); all when absent. */
  focusLines?: ReadonlySet<number>;
  /** Folders opened while folders start closed. */
  openFolders: ReadonlySet<string>;
  measure: (text: string) => number;
};

export type StructureLayout = GraphLayout & { subgraph: Subgraph; collapsed: boolean };

/** The files and links of the view: the focus's closure on one side, one Pass when asked. */
export function structureSubgraph(graph: IncludeGraph, focus: string, options: Pick<StructureOptions, "side" | "showImplied" | "focusLines">): Subgraph {
  const reduced = !options.showImplied;
  if (options.side === "up" || !options.focusLines) return closure(graph, focus, options.side, reduced);
  // One Pass: only the focus's include lines in it, then everything those files reach.
  const lines = options.focusLines;
  const first = includesOf(graph, focus).filter((link) => link.lines.some((line) => lines.has(line)));
  const nodes = new Set<string>([focus]);
  for (const link of first) for (const fileId of closure(graph, link.target, "down", false).nodes) nodes.add(fileId);
  const reach = new Map(first.map((link) => [link.target, closure(graph, link.target, "down", false).nodes]));
  const links: IncludeLink[] = [];
  for (const fileId of nodes) {
    for (const link of includesOf(graph, fileId)) {
      if (!nodes.has(link.target)) continue;
      if (fileId === focus) {
        if (!first.includes(link)) continue;
        // Implied within this Pass: another of its includes brings the file in.
        const implied = first.some((other) => other.target !== link.target && reach.get(other.target)!.has(link.target));
        if (reduced && implied) continue;
        links.push(implied === link.implied ? link : { ...link, implied });
        continue;
      }
      if (reduced && link.implied) continue;
      links.push(link);
    }
  }
  return { nodes, links };
}

export function layoutStructure(graph: IncludeGraph, focus: string, options: StructureOptions): StructureLayout {
  const subgraph = structureSubgraph(graph, focus, options);
  const files = [...subgraph.nodes];
  const collapsed = options.groupFolders && files.length > STRUCTURE_COLLAPSE_LIMIT;

  // Which row draws each file: its own, or its closed folder's.
  const byFolder = new Map<string, string[]>();
  for (const fileId of files) {
    const folder = graph.files.get(fileId)!.folder;
    byFolder.set(folder, [...(byFolder.get(folder) ?? []), fileId]);
  }
  const rowOfFile = new Map<string, string>();
  const rows: LayoutRow[] = [];
  const base = { x: 0, y: 0, width: 0, column: 0 };
  for (const [folder, fileIds] of byFolder) {
    const closed = collapsed && fileIds.length > 1 && !options.openFolders.has(folder);
    if (closed) {
      const members = fileIds.filter((fileId) => fileId !== focus);
      const key = `folder:s|${folder}`;
      rows.push({ ...base, key, kind: "folder", groupKey: `s|${folder}`, folder, fileIds: members, open: false });
      for (const fileId of members) rowOfFile.set(fileId, key);
      if (members.length === fileIds.length) continue;
    }
    for (const fileId of closed ? [focus] : fileIds) {
      rows.push({ ...base, key: fileId, kind: "file", fileId, line: null, inGroup: false });
      rowOfFile.set(fileId, fileId);
    }
  }

  // dagre graph: rows as nodes, folders as parents when they are boxes.
  const g = new dagre.graphlib.Graph({ compound: options.groupFolders && !collapsed, multigraph: false });
  g.setGraph({ rankdir: options.direction, ranker: "network-simplex", nodesep: 14, ranksep: 64, edgesep: 6, marginx: 0, marginy: 0 });
  g.setDefaultEdgeLabel(() => ({}));
  const labelOf = (row: LayoutRow): string => (row.kind === "file" ? graph.files.get(row.fileId)!.name : row.kind === "folder" ? row.folder : "");
  for (const row of rows) {
    row.width = Math.min(MAX_ROW_WIDTH, Math.max(MIN_ROW_WIDTH, Math.ceil(options.measure(labelOf(row)) + ROW_CHROME)));
    g.setNode(row.key, { width: row.width, height: ROW_HEIGHT });
  }
  const boxFolders = new Set<string>();
  if (options.groupFolders && !collapsed) {
    for (const [folder, fileIds] of byFolder) {
      if (fileIds.length < 2) continue;
      boxFolders.add(folder);
      g.setNode(`box:${folder}`, { width: 0, height: 0 });
      for (const fileId of fileIds) g.setParent(fileId, `box:${folder}`);
    }
  }
  const byPair = new Map<string, { from: string; to: string; implied: boolean; count: number }>();
  for (const link of subgraph.links) {
    const from = rowOfFile.get(link.source);
    const to = rowOfFile.get(link.target);
    if (!from || !to || from === to) continue;
    const key = `${from}\u0000${to}`;
    const edge = byPair.get(key);
    if (edge) {
      edge.count += 1;
      edge.implied &&= link.implied;
      continue;
    }
    byPair.set(key, { from, to, implied: link.implied, count: 1 });
    // Implied links do not pull files into later layers.
    g.setEdge(from, to, { weight: link.implied ? 0 : 1, minlen: 1 });
  }
  dagre.layout(g);

  // dagre centres every layer on one x. Left to right, the rows of a layer start at the
  // left edge of its widest row instead, so names line up like a file list.
  const leftAlign = options.direction === "LR";
  const layerLeft = new Map<number, number>();
  for (const row of rows) {
    const node = g.node(row.key) as { x: number; y: number; rank?: number };
    row.x = node.x - row.width / 2;
    row.y = node.y - ROW_HEIGHT / 2;
    row.column = node.rank ?? 0;
    if (leftAlign) layerLeft.set(row.column, Math.min(layerLeft.get(row.column) ?? Infinity, row.x));
  }
  const shiftOf = new Map<string, number>();
  if (leftAlign) {
    for (const row of rows) {
      const shift = layerLeft.get(row.column)! - row.x;
      if (shift === 0) continue;
      shiftOf.set(row.key, shift);
      row.x += shift;
    }
  }
  const rowByKey = new Map(rows.map((row) => [row.key, row]));
  const boxes: LayoutBox[] = [...boxFolders].map((folder) => {
    const node = g.node(`box:${folder}`) as { x: number; y: number; width: number; height: number };
    const box = { key: `box:${folder}`, label: folder, x: node.x - node.width / 2, y: node.y - node.height / 2, width: node.width, height: node.height };
    if (!leftAlign) return box;
    // Keep dagre's padding around the moved rows.
    const members = (byFolder.get(folder) ?? []).map((fileId) => rowByKey.get(fileId)).filter((row): row is LayoutRow => !!row);
    if (members.length === 0) return box;
    const before = { left: Infinity, right: -Infinity };
    const after = { left: Infinity, right: -Infinity };
    for (const row of members) {
      const shift = shiftOf.get(row.key) ?? 0;
      before.left = Math.min(before.left, row.x - shift);
      before.right = Math.max(before.right, row.x - shift + row.width);
      after.left = Math.min(after.left, row.x);
      after.right = Math.max(after.right, row.x + row.width);
    }
    const left = after.left - (before.left - box.x);
    const right = after.right + (box.x + box.width - before.right);
    return { ...box, x: left, width: right - left };
  });
  const edges: LayoutEdge[] = [...byPair].map(([key, edge]) => {
    const points = (((g.edge(edge.from, edge.to) as { points?: Array<{ x: number; y: number }> } | undefined)?.points) ?? []).map((point) => ({ ...point }));
    // The ends sit on the rows' borders: they move with their rows.
    if (points.length > 0) {
      points[0]!.x += shiftOf.get(edge.from) ?? 0;
      points[points.length - 1]!.x += shiftOf.get(edge.to) ?? 0;
    }
    return { key, ...edge, path: smoothPath(points) };
  });

  const bounds = { minX: Infinity, minY: Infinity, maxX: -Infinity, maxY: -Infinity };
  for (const item of [...rows.map((row) => ({ x: row.x, y: row.y, width: row.width, height: ROW_HEIGHT })), ...boxes]) {
    bounds.minX = Math.min(bounds.minX, item.x);
    bounds.minY = Math.min(bounds.minY, item.y);
    bounds.maxX = Math.max(bounds.maxX, item.x + item.width);
    bounds.maxY = Math.max(bounds.maxY, item.y + item.height);
  }
  const columns = [...new Set(rows.map((row) => row.column))].sort((a, b) => a - b);
  return { rows, boxes, rowByKey, rowOfFile, edges, columns, bounds, subgraph, collapsed };
}

/** dagre's bend points as one smooth curve (quadratic joins through the midpoints). */
function smoothPath(points: ReadonlyArray<{ x: number; y: number }>): string {
  if (points.length === 0) return "";
  const [first, ...rest] = points;
  let d = `M${first!.x},${first!.y}`;
  if (rest.length === 1) return `${d} L${rest[0]!.x},${rest[0]!.y}`;
  for (let i = 0; i < rest.length - 1; i += 1) {
    const p = rest[i]!;
    const n = rest[i + 1]!;
    d += ` Q${p.x},${p.y} ${(p.x + n.x) / 2},${(p.y + n.y) / 2}`;
  }
  const last = rest[rest.length - 1]!;
  return `${d} L${last.x},${last.y}`;
}
