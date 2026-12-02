export const SHADER_REFGRAPH_SET_ROOT_EVENT = "shader-refgraph:set-root";

export type ShaderRefGraphRootHistoryMode = "none" | "push";

export type ShaderRefGraphSetRootDetail = {
  fileId?: string;
  resetViewport?: boolean;
  syncUrl?: boolean;
  interactionBoost?: boolean;
  historyMode?: ShaderRefGraphRootHistoryMode;
};

export function dispatchShaderRefGraphSetRoot(
  target: EventTarget,
  detail: ShaderRefGraphSetRootDetail,
): void {
  target.dispatchEvent(
    new CustomEvent<ShaderRefGraphSetRootDetail>(SHADER_REFGRAPH_SET_ROOT_EVENT, { detail }),
  );
}
