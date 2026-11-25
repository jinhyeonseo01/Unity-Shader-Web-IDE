import { isRuntimeTraceEnabled } from "../runtime-trace";

export function resolveRuntimeTraceEnabled(): boolean {
  return isRuntimeTraceEnabled();
}
