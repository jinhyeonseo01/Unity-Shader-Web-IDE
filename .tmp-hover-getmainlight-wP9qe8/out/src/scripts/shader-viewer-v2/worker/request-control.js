"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.RequestCancelledError = exports.REQUEST_CANCELLED_CODE = void 0;
exports.isRequestCancelledError = isRequestCancelledError;
exports.createRequestControl = createRequestControl;
exports.REQUEST_CANCELLED_CODE = "REQUEST_CANCELLED";
class RequestCancelledError extends Error {
    code = exports.REQUEST_CANCELLED_CODE;
    requestId;
    constructor(reason, options) {
        super(reason);
        this.name = "RequestCancelledError";
        this.requestId = options?.requestId ?? null;
    }
}
exports.RequestCancelledError = RequestCancelledError;
function isRequestCancelledError(error) {
    return error instanceof RequestCancelledError
        || (!!error && typeof error === "object" && error.code === exports.REQUEST_CANCELLED_CODE);
}
function createRequestControl(requestId, isCanceled) {
    const buildReason = (stage) => {
        const suffix = stage ? ` at ${stage}` : "";
        return `request ${requestId} canceled${suffix}`;
    };
    return {
        isCanceled,
        throwIfCanceled(stage) {
            if (!isCanceled())
                return;
            throw new RequestCancelledError(buildReason(stage), { requestId });
        },
        async yieldCheckpoint(stage) {
            if (isCanceled()) {
                throw new RequestCancelledError(buildReason(stage), { requestId });
            }
            await new Promise((resolve) => {
                setTimeout(resolve, 0);
            });
            if (isCanceled()) {
                throw new RequestCancelledError(buildReason(stage), { requestId });
            }
        },
    };
}
