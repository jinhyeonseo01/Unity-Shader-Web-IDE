import type { LSNotification } from "../ls/protocol";
import type { PrecisePreprocessProgressReporter } from "./preprocess/precise-preprocess-runtime";

export type HighlightAnalysisProgressReporter = {
  progressToken: string;
  recursiveVisitCount: number;
  lastCompositeVisitCount: number;
  lastSentAt: number;
};

type HighlightAnalysisProgressNotification = Extract<LSNotification, { type: "highlightAnalysisProgress" }>;

export function createHighlightAnalysisProgressReporter(
  progressToken: string | null | undefined,
): HighlightAnalysisProgressReporter | null {
  const normalized = String(progressToken || "").trim();
  if (!normalized) {
    return null;
  }
  return {
    progressToken: normalized,
    recursiveVisitCount: 0,
    lastCompositeVisitCount: 0,
    lastSentAt: 0,
  };
}

export function publishHighlightAnalysisProgress(
  postMessage: (notification: HighlightAnalysisProgressNotification) => void,
  reporter: HighlightAnalysisProgressReporter,
): void {
  postMessage({
    type: "highlightAnalysisProgress",
    payload: {
      progressToken: reporter.progressToken,
      recursiveVisitCount: reporter.recursiveVisitCount,
    },
  });
}

export function trackHighlightAnalysisVisit(
  postMessage: (notification: HighlightAnalysisProgressNotification) => void,
  reporter: HighlightAnalysisProgressReporter | null,
  recursiveVisitCount: number,
): void {
  if (!reporter) {
    return;
  }
  const normalizedCount = Math.max(0, Math.floor(Number(recursiveVisitCount) || 0));
  if (normalizedCount <= 0) {
    return;
  }
  const delta = normalizedCount <= reporter.lastCompositeVisitCount
    ? normalizedCount
    : normalizedCount - reporter.lastCompositeVisitCount;
  reporter.lastCompositeVisitCount = normalizedCount;
  reporter.recursiveVisitCount += Math.max(0, delta);
  const now = Date.now();
  if (now - reporter.lastSentAt < 333) {
    return;
  }
  reporter.lastSentAt = now;
  publishHighlightAnalysisProgress(postMessage, reporter);
}

export function flushHighlightAnalysisProgress(
  postMessage: (notification: HighlightAnalysisProgressNotification) => void,
  reporter: HighlightAnalysisProgressReporter | null,
): void {
  if (!reporter) {
    return;
  }
  publishHighlightAnalysisProgress(postMessage, reporter);
}

export function toPreciseProgressReporter(
  postMessage: (notification: HighlightAnalysisProgressNotification) => void,
  reporter: HighlightAnalysisProgressReporter | null | undefined,
): PrecisePreprocessProgressReporter | null {
  if (!reporter) {
    return null;
  }
  return {
    resetCompositeVisitTracking() {
      reporter.lastCompositeVisitCount = 0;
    },
    trackCompositeVisit(recursiveVisitCount: number) {
      trackHighlightAnalysisVisit(postMessage, reporter, recursiveVisitCount);
    },
  };
}
