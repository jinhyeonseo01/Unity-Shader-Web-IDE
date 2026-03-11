import type { LSInactiveBranchRangesResponse, LSNotification } from "../ls/protocol";
import type { ViewerV2Diagnostic } from "../types";
import { IndexStore } from "./index-store";
import { clearDiagnosticsComputationCache, provideDiagnostics } from "./providers/diagnostics";

type DiagnosticsCacheEntry = {
  diagnostics: ViewerV2Diagnostic[];
  docVersion: number;
  projectRevision: number;
};

export type DiagnosticsControllerDeps = {
  postMessage: (notification: LSNotification) => void;
  scheduleDrain?: (task: () => void) => void;
};

export type DiagnosticsController = {
  handleProjectReparse: (reparsedFileIds: Iterable<string>) => void;
  handleDocumentReparsed: (fileId: string, dependentFileIds?: Iterable<string>) => void;
  handleDocumentClosed: (fileId: string) => void;
  getDiagnosticsSnapshot: (fileId: string) => ViewerV2Diagnostic[];
  collectInactiveBranchRanges: (fileId: string) => LSInactiveBranchRangesResponse;
  clearDiagnosticsState: (fileId: string) => void;
};

export function createDiagnosticsController(
  store: IndexStore,
  deps: DiagnosticsControllerDeps,
): DiagnosticsController {
  const diagnosticsCache = new Map<string, DiagnosticsCacheEntry>();
  const dirtyDiagnosticsFileIds = new Set<string>();
  const queuedDiagnosticsFileIds = new Set<string>();
  const diagnosticsQueue: string[] = [];
  const scheduleDrainTask = deps.scheduleDrain || ((task: () => void) => {
    setTimeout(task, 0);
  });
  let diagnosticsProjectRevision = 0;
  let diagnosticsDrainScheduled = false;

  function publishDiagnostics(fileId: string): void {
    if (!store.getDocument(fileId)) {
      return;
    }
    deps.postMessage({
      type: "publishDiagnostics",
      payload: {
        fileId,
        diagnostics: getDiagnosticsSnapshot(fileId),
      },
    });
  }

  function bumpDiagnosticsProjectRevision(): void {
    diagnosticsProjectRevision += 1;
  }

  function readDiagnosticsCacheEntry(fileId: string): DiagnosticsCacheEntry | null {
    return diagnosticsCache.get(fileId) || null;
  }

  function isDiagnosticsCacheFresh(fileId: string): boolean {
    const entry = readDiagnosticsCacheEntry(fileId);
    const doc = store.getDocument(fileId);
    if (!entry || !doc) {
      return false;
    }
    return entry.docVersion === doc.version
      && entry.projectRevision === diagnosticsProjectRevision
      && !dirtyDiagnosticsFileIds.has(fileId);
  }

  function recomputeDiagnosticsSnapshot(fileId: string): ViewerV2Diagnostic[] {
    const doc = store.getDocument(fileId);
    if (!doc) {
      clearDiagnosticsState(fileId);
      return [];
    }
    const diagnostics = provideDiagnostics(store, fileId);
    diagnosticsCache.set(fileId, {
      diagnostics,
      docVersion: doc.version,
      projectRevision: diagnosticsProjectRevision,
    });
    dirtyDiagnosticsFileIds.delete(fileId);
    return diagnostics;
  }

  function getDiagnosticsSnapshot(fileId: string): ViewerV2Diagnostic[] {
    if (isDiagnosticsCacheFresh(fileId)) {
      return readDiagnosticsCacheEntry(fileId)?.diagnostics || [];
    }
    return recomputeDiagnosticsSnapshot(fileId);
  }

  function clearDiagnosticsState(fileId: string): void {
    if (!fileId) {
      return;
    }
    dirtyDiagnosticsFileIds.delete(fileId);
    queuedDiagnosticsFileIds.delete(fileId);
    diagnosticsCache.delete(fileId);
    clearDiagnosticsComputationCache(fileId);
  }

  function drainDiagnosticsQueueTurn(): void {
    let fileId = "";
    while (diagnosticsQueue.length > 0) {
      fileId = String(diagnosticsQueue.shift() || "");
      if (!fileId) {
        continue;
      }
      queuedDiagnosticsFileIds.delete(fileId);
      if (!store.getDocument(fileId)) {
        clearDiagnosticsState(fileId);
        fileId = "";
        continue;
      }
      if (!dirtyDiagnosticsFileIds.has(fileId)) {
        fileId = "";
        continue;
      }
      break;
    }

    if (!fileId) {
      return;
    }

    recomputeDiagnosticsSnapshot(fileId);
    publishDiagnostics(fileId);
    scheduleDiagnosticsDrain();
  }

  function scheduleDiagnosticsDrain(): void {
    if (diagnosticsDrainScheduled || diagnosticsQueue.length === 0) {
      return;
    }
    diagnosticsDrainScheduled = true;
    scheduleDrainTask(() => {
      diagnosticsDrainScheduled = false;
      drainDiagnosticsQueueTurn();
    });
  }

  function enqueueDiagnosticsRefresh(fileIds: Iterable<string>): void {
    for (const fileId of fileIds) {
      if (!fileId || !store.getDocument(fileId)) {
        continue;
      }
      dirtyDiagnosticsFileIds.add(fileId);
      if (queuedDiagnosticsFileIds.has(fileId)) {
        continue;
      }
      queuedDiagnosticsFileIds.add(fileId);
      diagnosticsQueue.push(fileId);
    }
    scheduleDiagnosticsDrain();
  }

  function handleProjectReparse(reparsedFileIds: Iterable<string>): void {
    const normalized = [...reparsedFileIds];
    clearDiagnosticsComputationCache();
    for (const fileId of normalized) {
      clearDiagnosticsState(fileId);
    }
    bumpDiagnosticsProjectRevision();
    enqueueDiagnosticsRefresh(normalized);
  }

  function handleDocumentReparsed(fileId: string, dependentFileIds: Iterable<string> = []): void {
    dirtyDiagnosticsFileIds.add(fileId);
    recomputeDiagnosticsSnapshot(fileId);
    publishDiagnostics(fileId);
    for (const dependentFileId of dependentFileIds) {
      clearDiagnosticsState(dependentFileId);
    }
    enqueueDiagnosticsRefresh(dependentFileIds);
  }

  function handleDocumentClosed(fileId: string): void {
    clearDiagnosticsState(fileId);
  }

  function collectInactiveBranchRanges(fileId: string): LSInactiveBranchRangesResponse {
    const doc = store.getDocument(fileId);
    if (!doc) {
      return {
        fileId,
        docVersion: 0,
        ranges: [],
      };
    }
    const inactiveLines = [...doc.preprocess.inactiveLines].sort((left, right) => left - right);
    const ranges: Array<{ startLine: number; endLine: number }> = [];
    let startLine = 0;
    let previousLine = 0;
    for (const line of inactiveLines) {
      const nextLine = Math.max(1, Math.floor(Number(line || 0)));
      if (!nextLine) {
        continue;
      }
      if (startLine === 0) {
        startLine = nextLine;
        previousLine = nextLine;
        continue;
      }
      if (nextLine === previousLine + 1) {
        previousLine = nextLine;
        continue;
      }
      ranges.push({ startLine, endLine: previousLine });
      startLine = nextLine;
      previousLine = nextLine;
    }
    if (startLine > 0) {
      ranges.push({ startLine, endLine: previousLine });
    }
    return {
      fileId,
      docVersion: doc.version,
      ranges,
    };
  }

  return {
    handleProjectReparse,
    handleDocumentReparsed,
    handleDocumentClosed,
    getDiagnosticsSnapshot,
    collectInactiveBranchRanges,
    clearDiagnosticsState,
  };
}
