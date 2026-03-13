import {
  PREPROCESS_TASK_PRIORITY_BACKGROUND,
  PREPROCESS_TASK_PRIORITY_USER_VISIBLE,
} from "./constants";
import {
  hasLoadingPopupTask,
  listLoadingPopupTaskIds,
  removeLoadingPopupTask,
  upsertLoadingPopupTask,
} from "../viewer/loading-status";
import { getLiveModelForFile, getTrackedModelVersion } from "./model-registry";
import { markPreciseAnalysisState } from "./runtime-state";
import type {
  PreprocessBackgroundTask,
  PreprocessBackgroundTaskKind,
  PreprocessBackgroundTaskPopupPolicy,
  PreprocessTaskDependency,
  PreciseDemandCompletenessMode,
  RuntimeState,
} from "./runtime-state";
import type {
  HighlightPreprocessAnalysisDeps,
  StrictOverlayTargetList,
} from "./preprocess-analysis-types";
import { traceRuntime } from "../runtime-trace";
import {
  buildHighlightAnalysisWarmupKey,
  isPreciseAnalysisReadyForFile,
  isRequestedOverlayCovered,
  normalizeRequestedOverlayTargets,
  planRootWarmupTargets,
} from "./preprocess-overlay-state";
import { isStrictRootPreciseReadyForFile } from "./strict-navigation-readiness";
import { resolveVisibleConvergenceStageDetail } from "./visible-convergence-stage";
import type { LSHighlightAnalysisProgressStageId } from "../ls/protocol";

let preprocessTaskProgressSequence = 0;
const HIGHLIGHT_ANALYSIS_STAGE_TEXT_KEYS: Record<
  LSHighlightAnalysisProgressStageId,
  Parameters<HighlightPreprocessAnalysisDeps["text"]>[1]
> = {
  "scan-reachable-source": "loading.popup.highlightAnalysisStage.scanReachableSource",
  "read-persisted-cache": "loading.popup.highlightAnalysisStage.readPersistedCache",
  "verify-persisted-cache": "loading.popup.highlightAnalysisStage.verifyPersistedCache",
  "reuse-persisted-cache": "loading.popup.highlightAnalysisStage.reusePersistedCache",
  "compute-composite": "loading.popup.highlightAnalysisStage.computeComposite",
  "write-persisted-cache": "loading.popup.highlightAnalysisStage.writePersistedCache",
};

function buildPreprocessTaskKey(
  kind: PreprocessBackgroundTaskKind,
  fileId: string,
  analysisKey: string | null,
  targetFileId: string | null = null,
): string {
  return `${kind}\u0000${fileId}\u0000${analysisKey || ""}\u0000${targetFileId || ""}`;
}

function createPreprocessTaskProgressToken(taskKind: PreprocessBackgroundTaskKind, fileId: string): string {
  preprocessTaskProgressSequence += 1;
  return `preprocess-progress:${taskKind}:${Date.now()}:${preprocessTaskProgressSequence}:${fileId}`;
}

function comparePreprocessTaskPriority(left: PreprocessBackgroundTask, right: PreprocessBackgroundTask): number {
  if (left.priority !== right.priority) {
    return right.priority - left.priority;
  }
  return left.createdAt - right.createdAt;
}

function tracePreprocessTaskEvent(
  event: string,
  task: Pick<
    PreprocessBackgroundTask,
    "taskId"
    | "kind"
    | "fileId"
    | "analysisKey"
    | "targetFileId"
    | "priority"
    | "demandCompleteness"
    | "status"
    | "createdAt"
    | "enqueuedAt"
    | "queueLengthAtEnqueue"
    | "runSliceCount"
  >,
  detail?: Record<string, unknown>,
): void {
  traceRuntime("highlight", event, {
    taskId: task.taskId,
    taskKind: task.kind,
    fileId: task.fileId,
    analysisKey: task.analysisKey,
    targetFileId: task.targetFileId,
    priority: task.priority,
    demandCompleteness: task.demandCompleteness,
    status: task.status,
    createdAt: task.createdAt,
    enqueuedAt: task.enqueuedAt,
    queueLengthAtEnqueue: task.queueLengthAtEnqueue,
    runSliceCount: task.runSliceCount,
    ...(detail || {}),
  });
}

function clearQueuedHighlightAnalysisPopupTimer(state: RuntimeState): void {
  for (const timerId of state.highlightAnalysisQueuedPopupTimerByTaskId.values()) {
    window.clearTimeout(timerId);
  }
  state.highlightAnalysisQueuedPopupTimerByTaskId.clear();
}

function clearQueuedHighlightAnalysisPopupTimerForTask(state: RuntimeState, popupTaskId: string): void {
  const timerId = state.highlightAnalysisQueuedPopupTimerByTaskId.get(popupTaskId);
  if (timerId !== undefined) {
    window.clearTimeout(timerId);
    state.highlightAnalysisQueuedPopupTimerByTaskId.delete(popupTaskId);
  }
}

function buildQueuedPreprocessPopupContent(
  state: RuntimeState,
  deps: HighlightPreprocessAnalysisDeps,
  task: PreprocessBackgroundTask,
): {
  title: string;
  detail: string;
  meta: string | null;
  background?: boolean;
} {
  const isCurrentFile = task.fileId === state.documentState.currentFileId;
  const progressState = task.progressToken
    ? state.highlightAnalysisProgressByToken.get(task.progressToken) || null
    : null;
  const stageDetail = progressState?.stageId
    ? deps.text(state, HIGHLIGHT_ANALYSIS_STAGE_TEXT_KEYS[progressState.stageId])
    : null;
  const visibleConvergenceDetail = isCurrentFile
    ? resolveVisibleConvergenceStageDetail(state, deps.text, task.fileId)
    : null;
  const progressMeta = progressState
    ? deps.text(state, "loading.popup.highlightAnalysisProgress", {
      count: Math.max(0, Math.floor(Number(progressState.recursiveVisitCount || 0))),
    })
    : null;
  const backgroundMeta = isCurrentFile ? null : deps.text(state, "loading.popup.meta.background");
  const fileMeta = task.fileId || null;
  const mergedMeta = fileMeta && progressMeta
    ? `${fileMeta} · ${progressMeta}`
    : fileMeta || progressMeta;
  const decoratedMeta = mergedMeta && backgroundMeta
    ? `${mergedMeta} · ${backgroundMeta}`
    : mergedMeta || backgroundMeta;
  if (task.kind === "interactive-precise-overlay") {
    return {
      title: deps.text(state, "loading.popup.preciseNavigationTitle"),
      detail: stageDetail || deps.text(state, "loading.popup.preciseNavigationDetail"),
      meta: task.targetFileId || decoratedMeta,
      background: !isCurrentFile,
    };
  }
  return {
    title: deps.text(state, "loading.popup.preprocessAnalysisTitle"),
    detail: stageDetail || visibleConvergenceDetail || deps.text(state, "loading.popup.preprocessAnalysisDetail"),
    meta: decoratedMeta,
    background: !isCurrentFile,
  };
}

const PREPROCESS_LOADING_TASK_ID_PREFIX = "preprocess-task:";

function buildPreprocessLoadingPopupTaskId(task: Pick<PreprocessBackgroundTask, "taskId">): string {
  return `${PREPROCESS_LOADING_TASK_ID_PREFIX}${task.taskId}`;
}

function resolveQueuedPreprocessPopupTasks(state: RuntimeState): PreprocessBackgroundTask[] {
  const currentFileId = state.documentState.currentFileId;
  const candidates = [...state.preprocessTaskByKey.values()]
    .filter((task) => task.popupPolicy !== "none");
  if (candidates.length === 0) {
    return [];
  }
  candidates.sort((left, right) => {
    const leftIsCurrent = left.fileId === currentFileId;
    const rightIsCurrent = right.fileId === currentFileId;
    if (leftIsCurrent !== rightIsCurrent) {
      return leftIsCurrent ? -1 : 1;
    }
    if (left.status !== right.status) {
      return left.status === "running" ? -1 : 1;
    }
    if (left.priority !== right.priority) {
      return right.priority - left.priority;
    }
    if (left.popupPolicy !== right.popupPolicy) {
      return left.popupPolicy === "immediate" ? -1 : 1;
    }
    return left.createdAt - right.createdAt;
  });
  return candidates;
}

export function createPreprocessTaskQueueController(
  state: RuntimeState,
  deps: HighlightPreprocessAnalysisDeps,
  callbacks: {
    runInteractiveIncludePreloadTask: (fileId: string) => Promise<void>;
    runPreciseIncludeSourcePrimeTask: (
      fileId: string,
      analysisKey: string,
      targetFileId: string,
      priority: number,
    ) => Promise<void>;
    runPrecisePreprocessTask: (
      fileId: string,
      analysisKey: string,
      progressToken: string | null,
      priority: number,
      resolveDemandCompleteness: () => PreciseDemandCompletenessMode,
    ) => Promise<void>;
    runPreciseOverlayPrimingTask: (fileId: string, analysisKey: string, targetFileId: string) => Promise<void>;
  },
) {
  function captureTaskDependency(taskKey: string, promise: Promise<void>): PreprocessTaskDependency {
    return {
      taskKey,
      promise,
    };
  }

  function enqueuePreciseIncludeSourcePrimeTask(
    fileId: string,
    analysisKey: string,
    targetFileId: string,
    priority: number,
  ): PreprocessTaskDependency {
    const taskKey = buildPreprocessTaskKey("precise-include-source-prime", fileId, analysisKey, targetFileId);
    const promise = enqueuePreprocessTask({
      kind: "precise-include-source-prime",
      fileId,
      analysisKey,
      targetFileId,
      priority,
      popupPolicy: "none",
      run: () => callbacks.runPreciseIncludeSourcePrimeTask(fileId, analysisKey, targetFileId, priority),
    });
    return captureTaskDependency(taskKey, promise);
  }

function syncQueuedPreprocessTaskPopup(): void {
  if (state.highlightAnalysisBusy) {
    clearQueuedHighlightAnalysisPopupTimer(state);
    for (const taskId of listLoadingPopupTaskIds(state.layout, { taskIdPrefix: PREPROCESS_LOADING_TASK_ID_PREFIX })) {
      removeLoadingPopupTask(state.layout, taskId);
    }
    return;
  }
  const tasks = resolveQueuedPreprocessPopupTasks(state);
  const visiblePopupTaskIds = new Set(tasks.map((task) => buildPreprocessLoadingPopupTaskId(task)));

  for (const popupTaskId of listLoadingPopupTaskIds(state.layout, { taskIdPrefix: PREPROCESS_LOADING_TASK_ID_PREFIX })) {
    if (!visiblePopupTaskIds.has(popupTaskId)) {
      removeLoadingPopupTask(state.layout, popupTaskId);
    }
  }
  for (const popupTaskId of [...state.highlightAnalysisQueuedPopupTimerByTaskId.keys()]) {
    if (!visiblePopupTaskIds.has(popupTaskId)) {
      clearQueuedHighlightAnalysisPopupTimerForTask(state, popupTaskId);
    }
  }

  if (tasks.length === 0) {
    clearQueuedHighlightAnalysisPopupTimer(state);
    return;
  }
  let hasVisiblePreprocessTaskCard =
    listLoadingPopupTaskIds(state.layout, { taskIdPrefix: PREPROCESS_LOADING_TASK_ID_PREFIX }).length > 0;
  for (const task of tasks) {
    const popupTaskId = buildPreprocessLoadingPopupTaskId(task);
    const content = buildQueuedPreprocessPopupContent(state, deps, task);
    const presetId = task.kind === "interactive-precise-overlay" ? "precise-navigation" : "preprocess-analysis";
    const showNow =
      task.popupPolicy === "immediate"
      || hasLoadingPopupTask(state.layout, popupTaskId)
      || hasVisiblePreprocessTaskCard;
    if (showNow) {
      clearQueuedHighlightAnalysisPopupTimerForTask(state, popupTaskId);
      upsertLoadingPopupTask(state.layout, popupTaskId, presetId, content);
      hasVisiblePreprocessTaskCard = true;
      continue;
    }
    if (state.highlightAnalysisQueuedPopupTimerByTaskId.has(popupTaskId)) {
      continue;
    }
    const timerId = window.setTimeout(() => {
      state.highlightAnalysisQueuedPopupTimerByTaskId.delete(popupTaskId);
      const currentTask = resolveQueuedPreprocessPopupTasks(state)
        .find((candidate) => buildPreprocessLoadingPopupTaskId(candidate) === popupTaskId);
      if (!currentTask || state.highlightAnalysisBusy) {
        return;
      }
      upsertLoadingPopupTask(
        state.layout,
        popupTaskId,
        currentTask.kind === "interactive-precise-overlay" ? "precise-navigation" : "preprocess-analysis",
        buildQueuedPreprocessPopupContent(state, deps, currentTask),
      );
    }, 120);
    state.highlightAnalysisQueuedPopupTimerByTaskId.set(popupTaskId, timerId);
  }
}

  function schedulePreprocessTaskRunner(): void {
    if (state.preprocessTaskRunner) {
      return;
    }
    state.preprocessTaskRunner = (async () => {
      try {
        while (state.preprocessTaskQueue.length > 0) {
          state.preprocessTaskQueue.sort(comparePreprocessTaskPriority);
          const task = state.preprocessTaskQueue.shift() || null;
          if (!task) {
            break;
          }
          if (!state.preprocessTaskByKey.has(task.taskKey)) {
            continue;
          }
          task.status = "running";
          task.runSliceCount += 1;
          const runStartedAt = performance.now();
          const waitMs = Math.round((runStartedAt - task.enqueuedAt) * 10) / 10;
          tracePreprocessTaskEvent("preprocess-task-run-start", task, {
            waitMs,
            queueLengthAtStart: state.preprocessTaskQueue.length,
          });
          syncQueuedPreprocessTaskPopup();
          let dependencyWaitMs = 0;
          let runMs = 0;
          try {
            const dependencyWaitStartedAt = performance.now();
            for (const dependency of task.dependsOn) {
              // eslint-disable-next-line no-await-in-loop
              await dependency.promise;
            }
            dependencyWaitMs = Math.round((performance.now() - dependencyWaitStartedAt) * 10) / 10;
            tracePreprocessTaskEvent("preprocess-task-dependencies-ready", task, {
              waitMs,
              dependencyWaitMs,
              dependencyCount: task.dependsOn.length,
            });
            const taskRunStartedAt = performance.now();
            await task.run();
            runMs = Math.round((performance.now() - taskRunStartedAt) * 10) / 10;
            task.resolve();
            tracePreprocessTaskEvent("preprocess-task-run-complete", task, {
              waitMs,
              dependencyWaitMs,
              runMs,
              totalElapsedMs: Math.round((performance.now() - runStartedAt) * 10) / 10,
              outcome: "resolved",
            });
          } catch (error) {
            task.reject(error);
            tracePreprocessTaskEvent("preprocess-task-run-complete", task, {
              waitMs,
              dependencyWaitMs,
              runMs,
              totalElapsedMs: Math.round((performance.now() - runStartedAt) * 10) / 10,
              outcome: "rejected",
              error,
            });
          } finally {
            if (task.progressToken) {
              state.highlightAnalysisProgressByToken.delete(task.progressToken);
            }
            state.preprocessTaskByKey.delete(task.taskKey);
            syncQueuedPreprocessTaskPopup();
          }
        }
      } finally {
        state.preprocessTaskRunner = null;
        syncQueuedPreprocessTaskPopup();
        if (state.preprocessTaskQueue.length > 0) {
          schedulePreprocessTaskRunner();
        }
      }
    })();
  }

  function enqueuePreprocessTask(
    input: {
      kind: PreprocessBackgroundTaskKind;
      fileId: string;
      analysisKey: string | null;
      targetFileId?: string | null;
      priority: number;
      popupPolicy?: PreprocessBackgroundTaskPopupPolicy;
      progressToken?: string | null;
      demandCompleteness?: PreciseDemandCompletenessMode;
      dependsOn?: PreprocessTaskDependency[];
      run: () => Promise<void>;
    },
  ): Promise<void> {
    const taskKey = buildPreprocessTaskKey(input.kind, input.fileId, input.analysisKey, input.targetFileId || null);
    const existing = state.preprocessTaskByKey.get(taskKey);
    if (existing) {
      const previousPriority = existing.priority;
      existing.priority = Math.max(existing.priority, input.priority);
      if (!existing.progressToken && input.progressToken) {
        existing.progressToken = input.progressToken;
      }
      if (input.demandCompleteness === "strict-complete") {
        existing.demandCompleteness = "strict-complete";
      }
      tracePreprocessTaskEvent("preprocess-task-reuse", existing, {
        requestedPriority: input.priority,
        previousPriority,
        nextPriority: existing.priority,
        requestedDemandCompleteness: input.demandCompleteness || "best-effort",
      });
      return existing.promise;
    }
    let resolveTask = () => {};
    let rejectTask = (_error: unknown) => {};
    const promise = new Promise<void>((resolve, reject) => {
      resolveTask = resolve;
      rejectTask = reject;
    });
    const task: PreprocessBackgroundTask = {
      taskId: `preprocess-task-${++state.preprocessTaskSequence}`,
      taskKey,
      kind: input.kind,
      fileId: input.fileId,
      analysisKey: input.analysisKey,
      targetFileId: input.targetFileId || null,
      priority: input.priority,
      popupPolicy: input.popupPolicy || "none",
      dependsOn: [...(input.dependsOn || [])],
      progressToken: input.progressToken || null,
      demandCompleteness: input.demandCompleteness || "best-effort",
      createdAt: Date.now(),
      enqueuedAt: performance.now(),
      queueLengthAtEnqueue: state.preprocessTaskQueue.length,
      runSliceCount: 0,
      status: "pending",
      run: input.run,
      promise,
      resolve: resolveTask,
      reject: rejectTask,
    };
    state.preprocessTaskByKey.set(taskKey, task);
    state.preprocessTaskQueue.push(task);
    tracePreprocessTaskEvent("preprocess-task-enqueue", task, {
      queueLengthAfterEnqueue: state.preprocessTaskQueue.length,
      dependencyCount: task.dependsOn.length,
      popupPolicy: task.popupPolicy,
    });
    syncQueuedPreprocessTaskPopup();
    schedulePreprocessTaskRunner();
    return promise;
  }

  function requestInteractiveIncludePreloadTask(fileId: string): Promise<void> {
    if (!fileId || !state.documentState.filesById.has(fileId)) {
      return Promise.resolve();
    }
    const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
    traceRuntime("highlight", "request-include-preload", {
      fileId,
      analysisKey,
    });
    return enqueuePreprocessTask({
      kind: "interactive-include-preload",
      fileId,
      analysisKey,
      priority: PREPROCESS_TASK_PRIORITY_BACKGROUND,
      popupPolicy: "none",
      run: () => callbacks.runInteractiveIncludePreloadTask(fileId),
    });
  }

  function requestPreciseAnalysisWarmupForFile(
    fileId: string,
    options?: {
      priority?: number;
      progressToken?: string | null;
      popupPolicy?: PreprocessBackgroundTaskPopupPolicy;
      force?: boolean;
      forceRecompute?: boolean;
      demandCompleteness?: PreciseDemandCompletenessMode;
    },
  ): Promise<void> {
    if (!state.preciseBranchTrackingEnabled) {
      return Promise.resolve();
    }
    if (!options?.force && !state.backgroundPrecisePreparationEnabled) {
      return Promise.resolve();
    }
    if (!fileId || !state.documentState.filesById.has(fileId)) {
      return Promise.resolve();
    }
    const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
    traceRuntime("highlight", "request-precise-warmup", {
      fileId,
      analysisKey,
      priority: options?.priority || PREPROCESS_TASK_PRIORITY_BACKGROUND,
      force: options?.force === true,
      forceRecompute: options?.forceRecompute === true,
      popupPolicy: options?.popupPolicy || "none",
      demandCompleteness: options?.demandCompleteness || "best-effort",
    });
    const demandCompleteness = options?.demandCompleteness || "best-effort";
    if (
      options?.forceRecompute !== true
      && (
      demandCompleteness === "strict-complete"
        ? isStrictRootPreciseReadyForFile(state, fileId, analysisKey)
        : isPreciseAnalysisReadyForFile(state, fileId, analysisKey)
      )
    ) {
      return Promise.resolve();
    }
    getLiveModelForFile(state, fileId);
    const version = getTrackedModelVersion(state, fileId);
    const priority = options?.priority || PREPROCESS_TASK_PRIORITY_BACKGROUND;
    const popupPolicy = options?.popupPolicy || "none";
    const requestedProgressToken = String(options?.progressToken || "").trim() || null;
    const progressToken = requestedProgressToken
      || (popupPolicy !== "none" ? createPreprocessTaskProgressToken("precise-preprocess", fileId) : null);
    const taskKey = buildPreprocessTaskKey("precise-preprocess", fileId, analysisKey);
    const warmupPlan = planRootWarmupTargets(state, fileId, analysisKey, 240);
    traceRuntime("highlight", "precise-warmup-plan", {
      fileId,
      analysisKey,
      plannerMode: warmupPlan.plannerMode,
      plannerModeReason: warmupPlan.plannerModeReason,
      directTargetCount: warmupPlan.directTargetCount,
      stickyAugmentTargetCount: warmupPlan.stickyAugmentTargetCount,
      rawClosureTargetCount: warmupPlan.rawClosureTargetCount,
    });
    const includePrimeDependencies = warmupPlan.targetFileIds
      .map((targetFileId) => enqueuePreciseIncludeSourcePrimeTask(fileId, analysisKey, targetFileId, priority));
    const promise = enqueuePreprocessTask({
      kind: "precise-preprocess",
      fileId,
      analysisKey,
      priority,
      popupPolicy,
      progressToken,
      demandCompleteness,
      dependsOn: includePrimeDependencies,
      run: () => callbacks.runPrecisePreprocessTask(
        fileId,
        analysisKey,
        state.preprocessTaskByKey.get(taskKey)?.progressToken || progressToken,
        priority,
        () => state.preprocessTaskByKey.get(buildPreprocessTaskKey("precise-preprocess", fileId, analysisKey))?.demandCompleteness || demandCompleteness,
      ),
    });
    const task = state.preprocessTaskByKey.get(taskKey);
    if (!isPreciseAnalysisReadyForFile(state, fileId, analysisKey)) {
      markPreciseAnalysisState(state, fileId, "precise-pending", analysisKey, version, task?.taskId || null);
    }
    traceRuntime("highlight", "request-precise-warmup-staged", {
      fileId,
      analysisKey,
      includePrimeTargetCount: includePrimeDependencies.length,
      priority,
      demandCompleteness: task?.demandCompleteness || demandCompleteness,
      forceRecompute: options?.forceRecompute === true,
      plannerMode: warmupPlan.plannerMode,
      plannerModeReason: warmupPlan.plannerModeReason,
      stickyAugmentTargetCount: warmupPlan.stickyAugmentTargetCount,
    });
    return promise;
  }

  async function requestPreciseInteractiveOverlayForFile(
    fileId: string,
    options?: {
      priority?: number;
      requestedTargetFileIds?: StrictOverlayTargetList;
    },
  ): Promise<void> {
    if (!state.preciseBranchTrackingEnabled || !state.documentState.filesById.has(fileId)) {
      return;
    }
    const analysisKey = buildHighlightAnalysisWarmupKey(state, fileId);
    const requestedTargets = normalizeRequestedOverlayTargets(
      state,
      fileId,
      analysisKey,
      options?.requestedTargetFileIds,
    );
    if (requestedTargets.length === 0 || isRequestedOverlayCovered(state, fileId, analysisKey, requestedTargets)) {
      return;
    }
    traceRuntime("highlight", "strict-overlay-targets-requested", {
      fileId,
      analysisKey,
      requestedTargetCount: requestedTargets.length,
    });
    const preciseTaskKey = buildPreprocessTaskKey("precise-preprocess", fileId, analysisKey);
    const preciseTask = state.preprocessTaskByKey.get(preciseTaskKey);
    const preciseTaskDependency = preciseTask
      ? captureTaskDependency(preciseTask.taskKey, preciseTask.promise)
      : null;
    await Promise.all(
      requestedTargets.map((targetFileId) => enqueuePreprocessTask({
        kind: "interactive-precise-overlay",
        fileId,
        analysisKey,
        targetFileId,
        priority: options?.priority || PREPROCESS_TASK_PRIORITY_USER_VISIBLE,
        popupPolicy: "none",
        dependsOn: preciseTaskDependency ? [preciseTaskDependency] : [],
        run: () => callbacks.runPreciseOverlayPrimingTask(fileId, analysisKey, targetFileId),
      })),
    );
  }

  function cancelQueuedPreprocessTasks(
    predicate: (task: PreprocessBackgroundTask) => boolean,
    options?: { reason?: string },
  ): void {
    const canceledTaskKeys = new Set<string>();
    const canceledTasks: PreprocessBackgroundTask[] = [];
    for (const task of state.preprocessTaskQueue) {
      if (!predicate(task)) {
        continue;
      }
      canceledTaskKeys.add(task.taskKey);
      canceledTasks.push(task);
      if (task.progressToken) {
        state.highlightAnalysisProgressByToken.delete(task.progressToken);
      }
      task.resolve();
      state.preprocessTaskByKey.delete(task.taskKey);
    }
    if (canceledTaskKeys.size === 0) {
      return;
    }
    state.preprocessTaskQueue = state.preprocessTaskQueue.filter((task) => !canceledTaskKeys.has(task.taskKey));
    traceRuntime("highlight", "preprocess-task-cancel-pending", {
      canceledTaskCount: canceledTasks.length,
      reason: options?.reason || null,
      tasks: canceledTasks.map((task) => ({
        taskId: task.taskId,
        taskKind: task.kind,
        fileId: task.fileId,
        analysisKey: task.analysisKey,
        targetFileId: task.targetFileId,
        priority: task.priority,
        demandCompleteness: task.demandCompleteness,
      })),
    });
    syncQueuedPreprocessTaskPopup();
  }

  function scheduleActiveFilePrecisePreparation(priority = PREPROCESS_TASK_PRIORITY_BACKGROUND): void {
    const currentFileId = state.documentState.currentFileId;
    if (!currentFileId) {
      return;
    }
    if (!state.preciseBranchTrackingEnabled || !state.backgroundPrecisePreparationEnabled) {
      return;
    }
    void requestPreciseAnalysisWarmupForFile(currentFileId, {
      priority,
      popupPolicy: "auto",
    }).catch((error) => {
      console.warn("[shader-viewer-v2] background precise preparation failed", { fileId: currentFileId, error });
    });
  }

  return {
    syncQueuedPreprocessTaskPopup,
    requestInteractiveIncludePreloadTask,
    requestPreciseAnalysisWarmupForFile,
    requestPreciseInteractiveOverlayForFile,
    cancelQueuedPreprocessTasks,
    scheduleActiveFilePrecisePreparation,
  };
}
