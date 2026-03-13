import { clamp, type GraphDirection, type GraphFileTypeFilter } from "./reference-graph-core";
import type { ForceTuning } from "./reference-graph-force";
import type { GraphRuntimeState } from "./reference-graph-runtime-types";
import {
  DEFAULT_FORCE_TUNING,
  DEFAULT_MAX_DEPTH,
  DEFAULT_SIMULATION_ACTIVE_FPS,
  MAX_FORCE_LINK_DISTANCE,
  MAX_MAX_DEPTH,
  MAX_SIMULATION_ACTIVE_FPS,
  MIN_FORCE_LINK_DISTANCE,
  MIN_MAX_DEPTH,
  MIN_SIMULATION_ACTIVE_FPS,
} from "./reference-graph-runtime-types";

export type ReferenceGraphOverlaySettingsSnapshot = {
  direction: GraphDirection;
  showCycleReferences: boolean;
  settingsPanelOpen: boolean;
  fileTypeFilter: GraphFileTypeFilter;
  maxDepth: number;
  simulationActiveFps: number;
  forceTuning: ForceTuning;
};

type OverlaySettingsRoot = {
  dataset: DOMStringMap;
};

const OVERLAY_SETTINGS_DATASET_KEY = "rgOverlaySettings";

function isGraphDirection(value: unknown): value is GraphDirection {
  return value === "downstream" || value === "upstream";
}

function isGraphFileTypeFilter(value: unknown): value is GraphFileTypeFilter {
  return value === "all" || value === "shader" || value === "hlsl" || value === "compute";
}

function normalizeForceValue(value: unknown, fallback: number): number {
  const numeric = typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return clamp(numeric, 0, 1);
}

function normalizeForceLinkDistance(value: unknown, fallback: number): number {
  const numeric = typeof value === "number" && Number.isFinite(value) ? value : fallback;
  return clamp(numeric, MIN_FORCE_LINK_DISTANCE, MAX_FORCE_LINK_DISTANCE);
}

function normalizeForceTuning(value: Partial<ForceTuning> | null | undefined): ForceTuning {
  return {
    center: normalizeForceValue(value?.center, DEFAULT_FORCE_TUNING.center),
    repulsion: normalizeForceValue(value?.repulsion, DEFAULT_FORCE_TUNING.repulsion),
    link: normalizeForceValue(value?.link, DEFAULT_FORCE_TUNING.link),
    radial: normalizeForceValue(value?.radial, DEFAULT_FORCE_TUNING.radial),
    linkDistance: normalizeForceLinkDistance(value?.linkDistance, DEFAULT_FORCE_TUNING.linkDistance),
  };
}

export function createDefaultReferenceGraphOverlaySettingsSnapshot(): ReferenceGraphOverlaySettingsSnapshot {
  return {
    direction: "downstream",
    showCycleReferences: true,
    settingsPanelOpen: false,
    fileTypeFilter: "all",
    maxDepth: DEFAULT_MAX_DEPTH,
    simulationActiveFps: DEFAULT_SIMULATION_ACTIVE_FPS,
    forceTuning: { ...DEFAULT_FORCE_TUNING },
  };
}

export function buildReferenceGraphOverlaySettingsSnapshot(
  input: Partial<ReferenceGraphOverlaySettingsSnapshot> | null | undefined,
): ReferenceGraphOverlaySettingsSnapshot {
  const fallback = createDefaultReferenceGraphOverlaySettingsSnapshot();
  const rawMaxDepth = typeof input?.maxDepth === "number" && Number.isFinite(input.maxDepth)
    ? input.maxDepth
    : fallback.maxDepth;
  const rawFps = typeof input?.simulationActiveFps === "number" && Number.isFinite(input.simulationActiveFps)
    ? input.simulationActiveFps
    : fallback.simulationActiveFps;
  return {
    direction: isGraphDirection(input?.direction) ? input.direction : fallback.direction,
    showCycleReferences: typeof input?.showCycleReferences === "boolean"
      ? input.showCycleReferences
      : fallback.showCycleReferences,
    settingsPanelOpen: typeof input?.settingsPanelOpen === "boolean"
      ? input.settingsPanelOpen
      : fallback.settingsPanelOpen,
    fileTypeFilter: isGraphFileTypeFilter(input?.fileTypeFilter) ? input.fileTypeFilter : fallback.fileTypeFilter,
    maxDepth: clamp(Math.round(rawMaxDepth), MIN_MAX_DEPTH, MAX_MAX_DEPTH),
    simulationActiveFps: clamp(Math.round(rawFps), MIN_SIMULATION_ACTIVE_FPS, MAX_SIMULATION_ACTIVE_FPS),
    forceTuning: normalizeForceTuning(input?.forceTuning),
  };
}

export function parseReferenceGraphOverlaySettingsValue(
  value: unknown,
): ReferenceGraphOverlaySettingsSnapshot | null {
  if (!value || typeof value !== "object") return null;
  const candidate = value as Partial<ReferenceGraphOverlaySettingsSnapshot>;
  if (!isGraphDirection(candidate.direction)) return null;
  if (typeof candidate.showCycleReferences !== "boolean") return null;
  if (typeof candidate.settingsPanelOpen !== "boolean") return null;
  if (!isGraphFileTypeFilter(candidate.fileTypeFilter)) return null;
  if (typeof candidate.maxDepth !== "number" || !Number.isFinite(candidate.maxDepth)) return null;
  if (typeof candidate.simulationActiveFps !== "number" || !Number.isFinite(candidate.simulationActiveFps)) return null;
  if (!candidate.forceTuning || typeof candidate.forceTuning !== "object") return null;
  const tuning = candidate.forceTuning as Partial<ForceTuning>;
  const tuningValues = [
    tuning.center,
    tuning.repulsion,
    tuning.link,
    tuning.radial,
    tuning.linkDistance,
  ];
  if (tuningValues.some((entry) => typeof entry !== "number" || !Number.isFinite(entry))) {
    return null;
  }
  return buildReferenceGraphOverlaySettingsSnapshot(candidate);
}

export function parseReferenceGraphOverlaySettings(
  raw: string,
): ReferenceGraphOverlaySettingsSnapshot | null {
  try {
    return parseReferenceGraphOverlaySettingsValue(JSON.parse(raw));
  } catch {
    return null;
  }
}

export function readReferenceGraphOverlaySettingsDataset(
  root: OverlaySettingsRoot,
): ReferenceGraphOverlaySettingsSnapshot | null {
  const raw = String(root.dataset[OVERLAY_SETTINGS_DATASET_KEY] || "").trim();
  if (!raw) return null;
  return parseReferenceGraphOverlaySettings(raw);
}

export function writeReferenceGraphOverlaySettingsDataset(
  root: OverlaySettingsRoot,
  snapshot: ReferenceGraphOverlaySettingsSnapshot | null,
): void {
  if (!snapshot) {
    delete root.dataset[OVERLAY_SETTINGS_DATASET_KEY];
    return;
  }
  root.dataset[OVERLAY_SETTINGS_DATASET_KEY] = JSON.stringify(buildReferenceGraphOverlaySettingsSnapshot(snapshot));
}

export function syncReferenceGraphPersistedDatasetState(
  state: Pick<
    GraphRuntimeState,
    | "root"
    | "selectedRootId"
    | "direction"
    | "showCycleReferences"
    | "settingsPanelOpen"
    | "fileTypeFilter"
    | "maxDepth"
    | "simulationActiveFps"
    | "forceTuning"
  >,
): void {
  if (state.selectedRootId) {
    state.root.dataset.fileId = state.selectedRootId;
  } else {
    delete state.root.dataset.fileId;
  }
  writeReferenceGraphOverlaySettingsDataset(
    state.root,
    buildReferenceGraphOverlaySettingsSnapshot({
      direction: state.direction,
      showCycleReferences: state.showCycleReferences,
      settingsPanelOpen: state.settingsPanelOpen,
      fileTypeFilter: state.fileTypeFilter,
      maxDepth: state.maxDepth,
      simulationActiveFps: state.simulationActiveFps,
      forceTuning: state.forceTuning,
    }),
  );
}
