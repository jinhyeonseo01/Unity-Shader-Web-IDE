import { mountShaderCodeViewersV2 } from "./bootstrap";

const roots = Array.from(document.querySelectorAll<HTMLElement>("[data-shader-viewer-v2-root]"));

if (roots.length > 0) {
  void mountShaderCodeViewersV2(roots).catch((error: unknown) => {
    console.error("[shader-viewer-v2] bootstrap failed", error);
  });
}
