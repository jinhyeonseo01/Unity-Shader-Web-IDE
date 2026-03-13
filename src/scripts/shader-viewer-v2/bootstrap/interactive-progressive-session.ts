import type {
  ProgressiveInteractiveKind,
  ProgressiveInteractivePhase,
  ProgressiveInteractiveSessionState,
  RuntimeState,
} from "./runtime-state";
import { getTrackedModelVersion, resolveModelFileIdFromUri } from "./model-registry";
import { getCurrentSemanticEnvironment } from "./semantic-environment";

type SessionPosition = {
  lineNumber: number;
  column: number;
};

type BeginSessionArgs = {
  kind: ProgressiveInteractiveKind;
  model: any;
  fileId: string;
  position: SessionPosition;
  enforceCursorPosition: boolean;
};

type ProgressiveSessionHandle = ProgressiveInteractiveSessionState;

type PreparedSessionResult = {
  payloadKey: string;
  response: unknown;
};

type SessionCacheRecord = {
  preparedResult: PreparedSessionResult | null;
};

function normalizePosition(position: SessionPosition): SessionPosition {
  return {
    lineNumber: Math.max(1, Math.floor(Number(position?.lineNumber || 1))),
    column: Math.max(1, Math.floor(Number(position?.column || 1))),
  };
}

export type InteractiveProgressiveSessionController = {
  beginSession: (args: BeginSessionArgs) => ProgressiveSessionHandle;
  isCurrent: (session: ProgressiveSessionHandle) => boolean;
  getCurrent: (kind: ProgressiveInteractiveKind) => ProgressiveSessionHandle | null;
  setPhase: (
    session: ProgressiveSessionHandle,
    phase: ProgressiveInteractivePhase,
    options?: { lastPayloadKey?: string | null },
  ) => void;
  getLastPayloadKey: (session: ProgressiveSessionHandle) => string | null;
  setPreparedResult: (
    session: ProgressiveSessionHandle,
    payloadKey: string,
    response: unknown,
  ) => void;
  getPreparedResult: <T>(
    kind: ProgressiveInteractiveKind,
    model: any,
    fileId: string,
    position: SessionPosition,
  ) => { session: ProgressiveSessionHandle; payloadKey: string; response: T } | null;
  clearKind: (kind: ProgressiveInteractiveKind) => void;
  clearAll: () => void;
};

let sessionSequence = 0;

export function createInteractiveProgressiveSessionController(
  state: RuntimeState,
): InteractiveProgressiveSessionController {
  const cacheByKind = new Map<ProgressiveInteractiveKind, SessionCacheRecord>();

  function createSessionId(kind: ProgressiveInteractiveKind): string {
    sessionSequence += 1;
    return `${kind}-${Date.now()}-${sessionSequence}`;
  }

  function getCurrent(kind: ProgressiveInteractiveKind): ProgressiveSessionHandle | null {
    return state.progressiveInteractiveSessionByKind.get(kind) || null;
  }

  function matchesEditorState(session: ProgressiveSessionHandle): boolean {
    const model = state.editor.getModel();
    if (!model) return false;
    const currentFileIdByUri = resolveModelFileIdFromUri(state, String(model?.uri || "")) || "";
    const currentVersion = getTrackedModelVersion(state, session.fileId);
    if (state.semanticWorkerConfigInFlight) return false;
    if (session.semanticEnvironmentSignature !== getCurrentSemanticEnvironment(state, session.fileId).key) {
      return false;
    }
    if (session.requestUri !== String(model?.uri || "")) return false;
    if (currentFileIdByUri !== session.fileId) return false;
    if (session.requestVersion !== currentVersion) return false;
    if (!session.enforceCursorPosition) return true;
    const position = state.editor.getPosition();
    return !!position
      && Number(position.lineNumber) === session.line
      && Number(position.column) === session.col;
  }

  function isCurrent(session: ProgressiveSessionHandle): boolean {
    const current = getCurrent(session.kind);
    if (!current || current.sessionId !== session.sessionId) {
      return false;
    }
    return matchesEditorState(current);
  }

  function beginSession(args: BeginSessionArgs): ProgressiveSessionHandle {
    const position = normalizePosition(args.position);
    const session: ProgressiveSessionHandle = {
      sessionId: createSessionId(args.kind),
      kind: args.kind,
      fileId: args.fileId,
      requestUri: String(args.model?.uri || ""),
      requestVersion: getTrackedModelVersion(state, args.fileId),
      semanticEnvironmentSignature: getCurrentSemanticEnvironment(state, args.fileId).key,
      line: position.lineNumber,
      col: position.column,
      enforceCursorPosition: args.enforceCursorPosition,
      phase: "pending-precise",
      lastPayloadKey: null,
    };
    state.progressiveInteractiveSessionByKind.set(args.kind, session);
    cacheByKind.set(args.kind, { preparedResult: null });
    return session;
  }

  function setPhase(
    session: ProgressiveSessionHandle,
    phase: ProgressiveInteractivePhase,
    options?: { lastPayloadKey?: string | null },
  ): void {
    if (!isCurrent(session)) return;
    const current = getCurrent(session.kind);
    if (!current) return;
    current.phase = phase;
    if (options && Object.prototype.hasOwnProperty.call(options, "lastPayloadKey")) {
      current.lastPayloadKey = options.lastPayloadKey || null;
    }
  }

  function getLastPayloadKey(session: ProgressiveSessionHandle): string | null {
    const current = getCurrent(session.kind);
    return current?.sessionId === session.sessionId ? current.lastPayloadKey || null : null;
  }

  function setPreparedResult(
    session: ProgressiveSessionHandle,
    payloadKey: string,
    response: unknown,
  ): void {
    if (!isCurrent(session)) return;
    const cache = cacheByKind.get(session.kind) || { preparedResult: null };
    cache.preparedResult = {
      payloadKey,
      response,
    };
    cacheByKind.set(session.kind, cache);
  }

  function getPreparedResult<T>(
    kind: ProgressiveInteractiveKind,
    model: any,
    fileId: string,
    position: SessionPosition,
  ): { session: ProgressiveSessionHandle; payloadKey: string; response: T } | null {
    const current = getCurrent(kind);
    const cache = cacheByKind.get(kind);
    if (!current || !cache?.preparedResult) {
      return null;
    }
    const normalizedPosition = normalizePosition(position);
    if (current.fileId !== fileId) return null;
    if (current.requestUri !== String(model?.uri || "")) return null;
    if (current.line !== normalizedPosition.lineNumber || current.col !== normalizedPosition.column) return null;
    if (!isCurrent(current)) return null;
    return {
      session: current,
      payloadKey: cache.preparedResult.payloadKey,
      response: cache.preparedResult.response as T,
    };
  }

  function clearKind(kind: ProgressiveInteractiveKind): void {
    state.progressiveInteractiveSessionByKind.delete(kind);
    cacheByKind.delete(kind);
  }

  function clearAll(): void {
    state.progressiveInteractiveSessionByKind.clear();
    cacheByKind.clear();
  }

  return {
    beginSession,
    isCurrent,
    getCurrent,
    setPhase,
    getLastPayloadKey,
    setPreparedResult,
    getPreparedResult,
    clearKind,
    clearAll,
  };
}
