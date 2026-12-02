// R10 (2026-12-02): Monaco from its ESM build, bundled by Vite and loaded on
// demand. Until 0.52.2 the site loaded the AMD build from jsDelivr; Monaco
// deprecated that build in 0.53 and its worker entry is gone.
//
// The full `monaco-editor` entry, as the AMD `editor.main` was: the
// tree-shakeable `features/register.all` (0.56+) leaves out editor features
// the viewer needs, among them document semantic tokens, which carry the
// analyzer's highlighting and the dimming of inactive code. The viewer only
// uses its own languages (hlsl, shaderlab), so the one worker it needs is the
// editor worker.
import EditorWorker from "monaco-editor/editor/editor.worker?worker";

type MonacoApi = any;

declare global {
  interface Window {
    MonacoEnvironment?: {
      getWorker?: (workerId: string, label: string) => Worker;
    };
  }
}

let monacoPromise: Promise<MonacoApi> | null = null;

export function loadMonaco(): Promise<MonacoApi> {
  monacoPromise ??= (async () => {
    window.MonacoEnvironment = { getWorker: () => new EditorWorker() };
    return import("monaco-editor");
  })();
  return monacoPromise;
}
