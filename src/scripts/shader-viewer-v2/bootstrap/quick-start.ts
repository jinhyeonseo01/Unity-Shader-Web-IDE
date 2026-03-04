import type { ViewerV2Manifest } from "../types";

export type QuickStartGroupKind = "shader" | "hlsl" | "compute" | "fullscreen" | "ui" | "cg";

export type QuickStartGroup = {
  kind: QuickStartGroupKind;
  fileIds: string[];
};

export const QUICK_START_TAB_ID = "__svv2_quick_start__";

function toLowerPath(path: string): string {
  return String(path || "").replace(/\\/g, "/").toLowerCase();
}

function getFileExtension(fileId: string): string {
  const normalized = toLowerPath(fileId);
  const dot = normalized.lastIndexOf(".");
  return dot >= 0 ? normalized.slice(dot) : "";
}

export function buildQuickStartGroups(files: ViewerV2Manifest["files"]): QuickStartGroup[] {
  const used = new Set<string>();
  const shader: string[] = [];
  const hlsl: string[] = [];
  const compute: string[] = [];
  const fullscreen: string[] = [];
  const ui: string[] = [];
  const cg: string[] = [];

  const pick = (bucket: string[], predicate: (fileId: string) => boolean): void => {
    const entry = files.find((file) => {
      const fileId = file.fileId;
      return !used.has(fileId) && predicate(fileId);
    });
    if (!entry) return;
    used.add(entry.fileId);
    bucket.push(entry.fileId);
  };

  const fillByExtension = (bucket: string[], extList: string[], maxCount: number): void => {
    for (const file of files) {
      if (bucket.length >= maxCount) break;
      const fileId = file.fileId;
      if (used.has(fileId)) continue;
      const ext = getFileExtension(fileId);
      if (!extList.includes(ext)) continue;
      used.add(fileId);
      bucket.push(fileId);
    }
  };

  const fillByPredicate = (bucket: string[], predicate: (fileId: string) => boolean, maxCount: number): void => {
    for (const file of files) {
      if (bucket.length >= maxCount) break;
      const fileId = file.fileId;
      if (used.has(fileId)) continue;
      if (!predicate(fileId)) continue;
      used.add(fileId);
      bucket.push(fileId);
    }
  };

  const pickByRegexList = (bucket: string[], patterns: RegExp[]): void => {
    for (const pattern of patterns) {
      pick(bucket, (fileId) => pattern.test(fileId));
    }
  };

  // Prefer representative files first so quick-start stays stable and useful across versions.
  pickByRegexList(fullscreen, [
    /<URP>\/Shaders\/PostProcessing\/FinalPost\.shader$/i,
    /<URP>\/Shaders\/PostProcessing\/UberPost\.shader$/i,
    /<URP>\/Shaders\/PostProcessing\/TemporalAA\.shader$/i,
    /<URP>\/Shaders\/Utils\/Blit\.shader$/i,
    /<URP>\/Shaders\/Utils\/CoreBlit\.shader$/i,
    /<URP>\/ShaderLibrary\/Debug\/DebuggingFullscreen\.hlsl$/i,
  ]);
  fillByPredicate(
    fullscreen,
    (fileId) => /postprocessing|fullscreen|(?:^|\/)blit/i.test(fileId) && /\.(shader|hlsl|hlsli)$/i.test(fileId),
    8,
  );

  pickByRegexList(ui, [
    /<URP>\/Shaders\/2D\/Sprite-Lit-Default\.shader$/i,
    /<URP>\/Shaders\/2D\/Sprite-Unlit-Default\.shader$/i,
    /<URP>\/Shaders\/2D\/Sprite-Mask\.shader$/i,
    /<URP>\/Shaders\/2D\/Shadow2D-Shadow-Sprite\.shader$/i,
    /<URP>\/Shaders\/2D\/Shadow2D-Unshadow-Sprite\.shader$/i,
    /<URP>\/Shaders\/2D\/Include\/SpriteMaskShared\.hlsl$/i,
  ]);
  fillByPredicate(
    ui,
    (fileId) => /\/2d\//i.test(fileId) && /\.(shader|hlsl|hlsli)$/i.test(fileId),
    6,
  );

  fillByExtension(cg, [".cg", ".cginc"], 4);

  pickByRegexList(shader, [
    /<URP>\/Shaders\/Lit\.shader$/i,
    /<URP>\/Shaders\/SimpleLit\.shader$/i,
    /<URP>\/Shaders\/Unlit\.shader$/i,
    /<URP>\/Shaders\/ComplexLit\.shader$/i,
    /<URP>\/Shaders\/BakedLit\.shader$/i,
    /<URP>\/Shaders\/Particles\/ParticlesLit\.shader$/i,
    /<URP>\/Shaders\/Particles\/ParticlesSimpleLit\.shader$/i,
    /<URP>\/Shaders\/Particles\/ParticlesUnlit\.shader$/i,
    /<URP>\/Shaders\/Terrain\/TerrainLit\.shader$/i,
    /<URP>\/Shaders\/Utils\/ScreenSpaceAmbientOcclusion\.shader$/i,
  ]);
  fillByExtension(shader, [".shader"], 10);

  pickByRegexList(hlsl, [
    /<URP>\/Shaders\/ShadowCasterPass\.hlsl$/i,
    /<URP>\/Shaders\/DepthOnlyPass\.hlsl$/i,
    /<URP>\/Shaders\/DepthNormalsPass\.hlsl$/i,
    /<URP>\/Shaders\/LitDepthNormalsPass\.hlsl$/i,
    /<URP>\/Shaders\/SimpleLitDepthNormalsPass\.hlsl$/i,
    /<URP>\/Shaders\/UnlitDepthNormalsPass\.hlsl$/i,
    /<URP>\/ShaderLibrary\/SSAO\.hlsl$/i,
    /<URP>\/ShaderLibrary\/Core\.hlsl$/i,
    /<URP>\/ShaderLibrary\/Lighting\.hlsl$/i,
    /<URP>\/ShaderLibrary\/Shadows\.hlsl$/i,
    /<URP>\/ShaderLibrary\/BRDF\.hlsl$/i,
    /<URP>\/ShaderLibrary\/Input\.hlsl$/i,
    /<URP>\/ShaderLibrary\/SurfaceInput\.hlsl$/i,
    /<URP>\/ShaderLibrary\/RealtimeLights\.hlsl$/i,
    /<URP>\/ShaderLibrary\/GlobalIllumination\.hlsl$/i,
    /<URP>\/ShaderLibrary\/SpaceTransforms\.hlsl$/i,
    /<URP>\/ShaderLibrary\/UnityInput\.hlsl$/i,
    /<URP>\/Shaders\/LitInput\.hlsl$/i,
    /<URP>\/Shaders\/SimpleLitInput\.hlsl$/i,
    /<URP>\/Shaders\/UnlitInput\.hlsl$/i,
    /<CORE>\/ShaderLibrary\/Common\.hlsl$/i,
    /<CORE>\/ShaderLibrary\/Color\.hlsl$/i,
  ]);
  fillByExtension(hlsl, [".hlsl", ".hlsli", ".cginc"], 12);

  pick(compute, (fileId) => /(?:^|\/).*\.compute$/i.test(fileId));
  fillByExtension(compute, [".compute"], 3);

  return [
    { kind: "shader", fileIds: shader },
    { kind: "hlsl", fileIds: hlsl },
    { kind: "fullscreen", fileIds: fullscreen },
    { kind: "ui", fileIds: ui },
    { kind: "cg", fileIds: cg },
    { kind: "compute", fileIds: compute },
  ];
}

export function isQuickStartTabId(fileId: string | null | undefined): boolean {
  return String(fileId || "") === QUICK_START_TAB_ID;
}
