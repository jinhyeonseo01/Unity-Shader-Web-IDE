export const REQUEST_CANCELLED_CODE = "REQUEST_CANCELLED";

export class RequestCancelledError extends Error {
  readonly code = REQUEST_CANCELLED_CODE;

  readonly requestId: number | null;

  constructor(reason: string, options?: { requestId?: number | null }) {
    super(reason);
    this.name = "RequestCancelledError";
    this.requestId = options?.requestId ?? null;
  }
}

export function isRequestCancelledError(error: unknown): error is RequestCancelledError {
  return error instanceof RequestCancelledError
    || (!!error && typeof error === "object" && (error as { code?: unknown }).code === REQUEST_CANCELLED_CODE);
}

export type RequestControl = {
  isCanceled(): boolean;
  throwIfCanceled(stage?: string): void;
  yieldCheckpoint(stage?: string): Promise<void>;
};

export function createRequestControl(
  requestId: number,
  isCanceled: () => boolean,
): RequestControl {
  const buildReason = (stage?: string) => {
    const suffix = stage ? ` at ${stage}` : "";
    return `request ${requestId} canceled${suffix}`;
  };

  return {
    isCanceled,
    throwIfCanceled(stage?: string) {
      if (!isCanceled()) return;
      throw new RequestCancelledError(buildReason(stage), { requestId });
    },
    async yieldCheckpoint(stage?: string) {
      if (isCanceled()) {
        throw new RequestCancelledError(buildReason(stage), { requestId });
      }
      await new Promise<void>((resolve) => {
        setTimeout(resolve, 0);
      });
      if (isCanceled()) {
        throw new RequestCancelledError(buildReason(stage), { requestId });
      }
    },
  };
}
