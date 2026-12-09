// Graph page settings kept with the IDE session (recent history): how many columns open on
// each side, whether implied includes are drawn, whether big columns fold into folders.
// The graph root's `data-rg-settings` carries them between the graph and the IDE.

import { DEFAULT_NEIGHBOR_DEPTH, MAX_NEIGHBOR_DEPTH } from "./include-graph-model";

export type ReferenceGraphSettings = {
  /** Columns opened on the includes side (right) and the includers side (left). */
  down: number;
  up: number;
  /** Draw includes another include already brings in (dashed). */
  showImplied: boolean;
  /** Fold a column with many files into folder groups. */
  groupFolders: boolean;
};

type DatasetHost = { dataset: DOMStringMap };

const DATASET_KEY = "rgSettings";

export function defaultReferenceGraphSettings(): ReferenceGraphSettings {
  return { down: DEFAULT_NEIGHBOR_DEPTH, up: DEFAULT_NEIGHBOR_DEPTH, showImplied: true, groupFolders: true };
}

export function clampNeighborDepth(value: number): number {
  return Math.min(MAX_NEIGHBOR_DEPTH, Math.max(0, Math.round(value)));
}

export function parseReferenceGraphSettingsValue(value: unknown): ReferenceGraphSettings | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<ReferenceGraphSettings>;
  const isDepth = (depth: unknown): depth is number => typeof depth === "number" && Number.isFinite(depth);
  if (!isDepth(candidate.down) || !isDepth(candidate.up)) return null;
  if (typeof candidate.showImplied !== "boolean" || typeof candidate.groupFolders !== "boolean") return null;
  return {
    down: clampNeighborDepth(candidate.down),
    up: clampNeighborDepth(candidate.up),
    showImplied: candidate.showImplied,
    groupFolders: candidate.groupFolders,
  };
}

export function readReferenceGraphSettingsDataset(root: DatasetHost): ReferenceGraphSettings | null {
  const raw = String(root.dataset[DATASET_KEY] || "").trim();
  if (!raw) return null;
  try {
    return parseReferenceGraphSettingsValue(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function writeReferenceGraphSettingsDataset(root: DatasetHost, settings: ReferenceGraphSettings | null): void {
  if (!settings) {
    delete root.dataset[DATASET_KEY];
    return;
  }
  root.dataset[DATASET_KEY] = JSON.stringify(settings);
}
