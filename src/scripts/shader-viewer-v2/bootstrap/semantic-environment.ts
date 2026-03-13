import type { ViewerV2LoadedProjectSymbols } from "../symbol-index-loader";
import { getTrackedModelVersion } from "./model-registry";
import { buildHighlightAnalysisWarmupKey } from "./preprocess-overlay-state";
import type {
  ProjectSnapshotId,
  RuntimeState,
  SemanticEnvironmentFlavor,
  SemanticEnvironmentSignature,
} from "./runtime-state";

function normalizeSnapshotSegment(snapshotId: ProjectSnapshotId | null, fallback: string): string {
  return snapshotId && snapshotId.trim() ? snapshotId : fallback;
}

export function buildProjectSymbolSnapshotId(
  loaded: Pick<
    ViewerV2LoadedProjectSymbols,
    | "buildVersion"
    | "versionDir"
    | "domains"
    | "symbolCount"
    | "referenceCount"
    | "typeCount"
    | "bindingCount"
    | "chunkCount"
    | "source"
  >,
): ProjectSnapshotId {
  const buildVersion = String(loaded.buildVersion || "").trim();
  const versionDir = String(loaded.versionDir || "").trim();
  if (buildVersion && versionDir) {
    return [loaded.source, versionDir, buildVersion].join("::");
  }
  const domainFingerprint = Object.entries(loaded.domains)
    .sort(([a], [b]) => a.localeCompare(b))
    .map(([domainKind, domain]) => `${domainKind}:${domain.symbols.length}:${domain.references.length}`)
    .join("|");
  return [
    loaded.source,
    loaded.symbolCount,
    loaded.referenceCount,
    loaded.typeCount,
    loaded.bindingCount,
    loaded.chunkCount,
    domainFingerprint,
  ].join("::");
}

function createSemanticEnvironmentSignature(
  state: RuntimeState,
  fileId: string,
  flavor: SemanticEnvironmentFlavor,
  snapshotId: ProjectSnapshotId | null,
  snapshotFallback: string,
): SemanticEnvironmentSignature {
  const docVersion = getTrackedModelVersion(state, fileId);
  const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
  const projectSnapshotId = snapshotId;
  const key = [
    fileId,
    docVersion,
    analysisKey,
    flavor,
    normalizeSnapshotSegment(projectSnapshotId, snapshotFallback),
  ].join("\u0000");
  return {
    fileId,
    docVersion,
    analysisKey,
    projectSnapshotId,
    flavor,
    key,
  };
}

export function getProvisionalSemanticEnvironment(
  state: RuntimeState,
  fileId: string,
): SemanticEnvironmentSignature {
  return createSemanticEnvironmentSignature(
    state,
    fileId,
    "provisional",
    state.projectSemanticSnapshotId,
    "pending-project-snapshot",
  );
}

export function canResolveStableSemanticEnvironment(state: RuntimeState): boolean {
  if (state.projectSemanticSnapshotId) return true;
  return state.projectSymbolsFailed;
}

export function getStableSemanticEnvironment(
  state: RuntimeState,
  fileId: string,
): SemanticEnvironmentSignature | null {
  if (!canResolveStableSemanticEnvironment(state)) {
    return null;
  }
  return createSemanticEnvironmentSignature(
    state,
    fileId,
    "stable",
    state.projectSemanticSnapshotId,
    "no-project-snapshot",
  );
}

export function getCurrentSemanticEnvironment(
  state: RuntimeState,
  fileId: string,
): SemanticEnvironmentSignature {
  return getStableSemanticEnvironment(state, fileId) || getProvisionalSemanticEnvironment(state, fileId);
}

export function didSemanticEnvironmentChange(
  previous: SemanticEnvironmentSignature | null | undefined,
  next: SemanticEnvironmentSignature | null | undefined,
): boolean {
  if (!previous && !next) return false;
  if (!previous || !next) return true;
  return previous.key !== next.key;
}
