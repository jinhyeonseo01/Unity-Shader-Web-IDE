import { traceRuntime } from "../runtime-trace";
import type { RuntimeState } from "./runtime-state";

export type ProjectConfigEpochReason =
  | "empty-project-state"
  | "project-symbol-hydration"
  | "project-symbol-restore"
  | "highlight-analysis-mode-sync"
  | "external-macro-sync";

type TraceDetails = Record<string, string | number | boolean | null | undefined>;

export function bumpProjectConfigEpochWithTrace(
  state: RuntimeState,
  phase: "begin" | "end",
  reason: ProjectConfigEpochReason,
  details?: TraceDetails,
): void {
  const previousEpoch = state.projectConfigEpoch;
  state.projectConfigEpoch += 1;
  const requestState = state.visibleSemanticTokenRequestState;
  traceRuntime("bootstrap", "project-config-epoch-bump", {
    phase,
    reason,
    previousEpoch,
    nextEpoch: state.projectConfigEpoch,
    projectConfigInFlight: state.projectConfigInFlight,
    currentFileId: state.documentState.currentFileId,
    visibleSemanticRequestFileId: requestState?.fileId || null,
    visibleSemanticRequestEpoch: requestState?.epoch ?? null,
    visibleSemanticRequestSemanticEnvironmentSignature: requestState?.semanticEnvironmentSignature ?? null,
    visibleSemanticRequestFlavor: requestState?.requestFlavor ?? null,
    visibleSemanticRequestKind: requestState?.requestKind || null,
    ...details,
  });
}
