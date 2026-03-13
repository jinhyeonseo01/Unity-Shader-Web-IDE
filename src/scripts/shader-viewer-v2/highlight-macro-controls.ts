export const HIGHLIGHT_EXTERNAL_MACRO_STORAGE_KEY = "shader-viewer-v2.highlight.externalMacros.v1";
export const HIGHLIGHT_EXTERNAL_MACRO_SCHEMA_VERSION = 2;
export const HIGHLIGHT_MACRO_EXPORT_FILE_NAME = "shader-viewer-v2-highlight-macros.json";
export const DEFAULT_HIGHLIGHT_MACRO_PRESET_ID = "lit-default";

export const HIGHLIGHT_MACRO_TOKEN_REGEX = /^[A-Za-z_][A-Za-z0-9_]*$/;

export type HighlightMacroBuiltinGroupId =
  | "urp-lighting"
  | "gi-probe"
  | "material-surface"
  | "engine-platform";

export type HighlightMacroSectionId =
  | "current-context"
  | HighlightMacroBuiltinGroupId
  | "saved-custom";

export type HighlightMacroPresetId =
  | "default-engine"
  | "baseline-none"
  | "lit-default"
  | "complexlit-default"
  | "terrain-lit-default"
  | "lit-lightmapped"
  | "lit-forwardplus"
  | "lit-deferred-decals"
  | "lit-reflection-probes"
  | "lit-dots-instanced"
  | "lit-motion-vectors"
  | "lit-probe-volumes-l1"
  | "lit-probe-volumes-l2"
  | "custom";

export type HighlightMacroPresetDescriptor = {
  presetId: Exclude<HighlightMacroPresetId, "custom">;
  macroNames: readonly string[];
};

export type HighlightMacroHelperDescriptor = {
  matchers: readonly string[];
  macroNames: readonly string[];
};

export type PersistedHighlightMacroSettings = {
  schemaVersion: number;
  selectedPresetId: string;
  enabledMacros: string[];
  savedCustomMacros?: string[];
};

const LEGACY_HIGHLIGHT_MACRO_ALIASES = new Map<string, string>([
  ["UNITY_INSTANCING_ENABLED", "INSTANCING_ON"],
  ["UNITY_PROCEDURAL_INSTANCING_ENABLED", "PROCEDURAL_INSTANCING_ON"],
  ["UNITY_DOTS_INSTANCING_ENABLED", "DOTS_INSTANCING_ON"],
  ["UNITY_STEREO_INSTANCING_ENABLED", "STEREO_INSTANCING_ON"],
  ["UNITY_STEREO_MULTIVIEW_ENABLED", "STEREO_MULTIVIEW_ON"],
]);

export const HIGHLIGHT_MACRO_SECTION_ORDER = [
  "current-context",
  "urp-lighting",
  "gi-probe",
  "material-surface",
  "engine-platform",
  "saved-custom",
] as const satisfies readonly HighlightMacroSectionId[];

export const HIGHLIGHT_BUILTIN_MACRO_GROUPS = [
  {
    groupId: "urp-lighting",
    macroNames: [
      "_MAIN_LIGHT_SHADOWS",
      "_MAIN_LIGHT_SHADOWS_CASCADE",
      "_MAIN_LIGHT_SHADOWS_SCREEN",
      "_ADDITIONAL_LIGHTS",
      "_ADDITIONAL_LIGHTS_VERTEX",
      "_ADDITIONAL_LIGHT_SHADOWS",
      "_SHADOWS_SOFT",
      "_SHADOWS_SOFT_LOW",
      "_SHADOWS_SOFT_MEDIUM",
      "_SHADOWS_SOFT_HIGH",
      "_LIGHT_LAYERS",
      "_LIGHT_COOKIES",
      "_FORWARD_PLUS",
      "_CLUSTER_LIGHT_LOOP",
      "_CASTING_PUNCTUAL_LIGHT_SHADOW",
      "_DBUFFER_MRT1",
      "_DBUFFER_MRT2",
      "_DBUFFER_MRT3",
      "_DECAL_NORMAL_BLEND_LOW",
      "_DECAL_NORMAL_BLEND_MEDIUM",
      "_DECAL_NORMAL_BLEND_HIGH",
      "_DECAL_LAYERS",
    ],
  },
  {
    groupId: "gi-probe",
    macroNames: [
      "LIGHTMAP_ON",
      "DIRLIGHTMAP_COMBINED",
      "DYNAMICLIGHTMAP_ON",
      "LIGHTMAP_SHADOW_MIXING",
      "SHADOWS_SHADOWMASK",
      "PROBE_VOLUMES_L1",
      "PROBE_VOLUMES_L2",
      "EVALUATE_SH_MIXED",
      "EVALUATE_SH_VERTEX",
      "LIGHTMAP_BICUBIC_SAMPLING",
      "_MIXED_LIGHTING_SUBTRACTIVE",
      "_SCREEN_SPACE_OCCLUSION",
      "_SCREEN_SPACE_IRRADIANCE",
      "_REFLECTION_PROBE_BLENDING",
      "_REFLECTION_PROBE_BOX_PROJECTION",
      "_REFLECTION_PROBE_ATLAS",
      "REFLECTION_PROBE_ROTATION",
      "USE_LEGACY_LIGHTMAPS",
    ],
  },
  {
    groupId: "material-surface",
    macroNames: [
      "_SURFACE_TYPE_TRANSPARENT",
      "_ALPHATEST_ON",
      "_ALPHAPREMULTIPLY_ON",
      "_ALPHAMODULATE_ON",
      "_NORMALMAP",
      "_PARALLAXMAP",
      "_EMISSION",
      "_METALLICSPECGLOSSMAP",
      "_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A",
      "_OCCLUSIONMAP",
      "_SPECULAR_SETUP",
      "_SPECULARHIGHLIGHTS_OFF",
      "_ENVIRONMENTREFLECTIONS_OFF",
      "_RECEIVE_SHADOWS_OFF",
      "_DETAIL_MULX2",
      "_DETAIL_SCALED",
      "_SPECGLOSSMAP",
      "_CLEARCOAT",
      "_CLEARCOATMAP",
      "_GBUFFER_NORMALS_OCT",
      "_MASKMAP",
      "_RENDER_PASS_ENABLED",
      "_ADD_PRECOMPUTED_VELOCITY",
      "_TERRAIN_BLEND_HEIGHT",
      "_TERRAIN_INSTANCED_PERPIXEL_NORMAL",
    ],
  },
  {
    groupId: "engine-platform",
    macroNames: [
      "INSTANCING_ON",
      "PROCEDURAL_INSTANCING_ON",
      "DOTS_INSTANCING_ON",
      "STEREO_INSTANCING_ON",
      "STEREO_MULTIVIEW_ON",
      "UNITY_SINGLE_PASS_STEREO",
      "UNITY_COLORSPACE_GAMMA",
      "UNITY_UV_STARTS_AT_TOP",
      "UNITY_REVERSED_Z",
      "SHADER_API_D3D11",
      "SHADER_API_GLES30",
      "SHADER_API_GLES3",
      "SHADER_API_GLCORE",
      "SHADER_API_MOBILE",
      "SHADER_API_VULKAN",
      "SHADER_API_METAL",
      "SHADER_API_WEBGPU",
      "SHADER_API_SWITCH",
      "SHADER_API_SWITCH2",
      "_WRITE_RENDERING_LAYERS",
      "DEBUG_DISPLAY",
      "EDITOR_VISUALIZATION",
      "LOD_FADE_CROSSFADE",
    ],
  },
] as const satisfies ReadonlyArray<{
  groupId: HighlightMacroBuiltinGroupId;
  macroNames: readonly string[];
}>;

export const HIGHLIGHT_INCLUDE_WITH_PRAGMAS_HELPERS = [
  {
    matchers: [
      "probevolumevariants.hlsl",
    ],
    macroNames: [
      "PROBE_VOLUMES_L1",
      "PROBE_VOLUMES_L2",
    ],
  },
  {
    matchers: [
      "renderinglayers.hlsl",
    ],
    macroNames: [
      "_LIGHT_LAYERS",
      "_WRITE_RENDERING_LAYERS",
      "_DECAL_LAYERS",
    ],
  },
  {
    matchers: [
      "dots.hlsl",
    ],
    macroNames: [
      "DOTS_INSTANCING_ON",
    ],
  },
  {
    matchers: [
      "foveatedrenderingkeywords.hlsl",
    ],
    macroNames: [
      "SUPPORTS_FOVEATED_RENDERING_NON_UNIFORM_RASTER",
      "_FOVEATED_RENDERING_NON_UNIFORM_RASTER",
    ],
  },
  {
    matchers: [
      "forwardpluskeyword.deprecated.hlsl",
    ],
    macroNames: [
      "_FORWARD_PLUS",
      "_CLUSTER_LIGHT_LOOP",
    ],
  },
] as const satisfies readonly HighlightMacroHelperDescriptor[];

export const HIGHLIGHT_BUILTIN_MACRO_NAMES = HIGHLIGHT_BUILTIN_MACRO_GROUPS.flatMap((group) => [...group.macroNames]);

const ENGINE_DEFAULT_MACROS = [
  "SHADER_API_D3D11",
  "UNITY_UV_STARTS_AT_TOP",
  "UNITY_REVERSED_Z",
] as const;

const LIT_DEFAULT_MACROS = [
  ...ENGINE_DEFAULT_MACROS,
  "INSTANCING_ON",
  "_MAIN_LIGHT_SHADOWS_CASCADE",
  "_SHADOWS_SOFT",
  "_ADDITIONAL_LIGHTS",
  "_ADDITIONAL_LIGHT_SHADOWS",
  "_NORMALMAP",
  "_EMISSION",
  "_METALLICSPECGLOSSMAP",
  "_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A",
  "_OCCLUSIONMAP",
  "_DETAIL_MULX2",
] as const;

export const HIGHLIGHT_MACRO_PRESETS = [
  {
    presetId: "default-engine",
    macroNames: [...ENGINE_DEFAULT_MACROS],
  },
  {
    presetId: "baseline-none",
    macroNames: [],
  },
  {
    presetId: "lit-default",
    macroNames: [...LIT_DEFAULT_MACROS],
  },
  {
    presetId: "complexlit-default",
    macroNames: [
      ...LIT_DEFAULT_MACROS,
      "_CLEARCOAT",
      "_CLEARCOATMAP",
      "_METALLICSPECGLOSSMAP",
      "_SMOOTHNESS_TEXTURE_ALBEDO_CHANNEL_A",
      "_OCCLUSIONMAP",
    ],
  },
  {
    presetId: "terrain-lit-default",
    macroNames: [
      ...LIT_DEFAULT_MACROS,
      "LIGHTMAP_ON",
      "DIRLIGHTMAP_COMBINED",
      "DYNAMICLIGHTMAP_ON",
      "_NORMALMAP",
      "_MASKMAP",
      "_TERRAIN_BLEND_HEIGHT",
      "_TERRAIN_INSTANCED_PERPIXEL_NORMAL",
    ],
  },
  {
    presetId: "lit-lightmapped",
    macroNames: [
      ...LIT_DEFAULT_MACROS,
      "LIGHTMAP_ON",
      "DIRLIGHTMAP_COMBINED",
      "DYNAMICLIGHTMAP_ON",
      "LIGHTMAP_SHADOW_MIXING",
      "SHADOWS_SHADOWMASK",
    ],
  },
  {
    presetId: "lit-forwardplus",
    macroNames: [
      ...LIT_DEFAULT_MACROS,
      "_FORWARD_PLUS",
      "_CLUSTER_LIGHT_LOOP",
      "_LIGHT_LAYERS",
      "_LIGHT_COOKIES",
      "_SCREEN_SPACE_OCCLUSION",
      "_SCREEN_SPACE_IRRADIANCE",
    ],
  },
  {
    presetId: "lit-deferred-decals",
    macroNames: [
      ...LIT_DEFAULT_MACROS,
      "_GBUFFER_NORMALS_OCT",
      "_DBUFFER_MRT1",
      "_DBUFFER_MRT2",
      "_DBUFFER_MRT3",
      "_DECAL_NORMAL_BLEND_HIGH",
      "_DECAL_LAYERS",
      "_WRITE_RENDERING_LAYERS",
    ],
  },
  {
    presetId: "lit-reflection-probes",
    macroNames: [
      ...LIT_DEFAULT_MACROS,
      "_REFLECTION_PROBE_BLENDING",
      "_REFLECTION_PROBE_BOX_PROJECTION",
      "_REFLECTION_PROBE_ATLAS",
      "REFLECTION_PROBE_ROTATION",
    ],
  },
  {
    presetId: "lit-dots-instanced",
    macroNames: [
      ...LIT_DEFAULT_MACROS,
      "DOTS_INSTANCING_ON",
    ],
  },
  {
    presetId: "lit-motion-vectors",
    macroNames: [
      ...LIT_DEFAULT_MACROS,
      "LOD_FADE_CROSSFADE",
      "_ADD_PRECOMPUTED_VELOCITY",
    ],
  },
  {
    presetId: "lit-probe-volumes-l1",
    macroNames: [
      ...LIT_DEFAULT_MACROS,
      "PROBE_VOLUMES_L1",
    ],
  },
  {
    presetId: "lit-probe-volumes-l2",
    macroNames: [
      ...LIT_DEFAULT_MACROS,
      "PROBE_VOLUMES_L2",
    ],
  },
] as const satisfies readonly HighlightMacroPresetDescriptor[];

const builtinMacroNameSet: Set<string> = new Set(HIGHLIGHT_BUILTIN_MACRO_NAMES);
const builtinMacroOrder: Map<string, number> = new Map(HIGHLIGHT_BUILTIN_MACRO_NAMES.map((name, index) => [name, index]));
const builtinMacroGroupByName: Map<string, HighlightMacroBuiltinGroupId> = new Map(
  HIGHLIGHT_BUILTIN_MACRO_GROUPS.flatMap((group) => group.macroNames.map((name) => [name, group.groupId] as const)),
);
const presetDescriptorById: Map<string, HighlightMacroPresetDescriptor> = new Map(
  HIGHLIGHT_MACRO_PRESETS.map((preset) => [preset.presetId, preset] as const),
);
const presetKeyById: Map<string, string> = new Map(
  HIGHLIGHT_MACRO_PRESETS.map((preset) => [
    preset.presetId,
    normalizeMacroTokenList(preset.macroNames).join("\u0000"),
  ] as const),
);

export function isHighlightMacroToken(value: unknown): value is string {
  return HIGHLIGHT_MACRO_TOKEN_REGEX.test(String(value || "").trim());
}

export function normalizeMacroTokenList(values: Iterable<unknown> | null | undefined): string[] {
  const out = new Set<string>();
  if (!values) return [];
  for (const value of values) {
    const normalized = normalizeHighlightMacroTokenAlias(String(value || "").trim());
    if (!normalized || !isHighlightMacroToken(normalized)) continue;
    out.add(normalized);
  }
  return [...out].sort(compareHighlightMacroNames);
}

export function normalizeHighlightMacroTokenAlias(value: string): string {
  const normalized = String(value || "").trim();
  return LEGACY_HIGHLIGHT_MACRO_ALIASES.get(normalized) || normalized;
}

export function compareHighlightMacroNames(a: string, b: string): number {
  const left = String(a || "").trim();
  const right = String(b || "").trim();
  const leftIndex = builtinMacroOrder.get(left);
  const rightIndex = builtinMacroOrder.get(right);
  if (typeof leftIndex === "number" && typeof rightIndex === "number") {
    return leftIndex - rightIndex;
  }
  if (typeof leftIndex === "number") return -1;
  if (typeof rightIndex === "number") return 1;
  return left.localeCompare(right, "en", { sensitivity: "base" });
}

export function isBuiltInHighlightMacro(name: string): boolean {
  return builtinMacroNameSet.has(String(name || "").trim());
}

export function getHighlightMacroBuiltinGroup(name: string): HighlightMacroBuiltinGroupId | null {
  return builtinMacroGroupByName.get(String(name || "").trim()) || null;
}

export function getHighlightPresetDescriptor(
  presetId: HighlightMacroPresetId,
): HighlightMacroPresetDescriptor | null {
  if (presetId === "custom") return null;
  return presetDescriptorById.get(presetId) || null;
}

export function resolveHighlightPresetMacros(presetId: HighlightMacroPresetId): string[] {
  const descriptor = getHighlightPresetDescriptor(presetId);
  return descriptor ? normalizeMacroTokenList(descriptor.macroNames) : [];
}

export function detectHighlightMacroPresetId(values: Iterable<unknown> | null | undefined): HighlightMacroPresetId {
  const key = normalizeMacroTokenList(values).join("\u0000");
  for (const preset of HIGHLIGHT_MACRO_PRESETS) {
    if (presetKeyById.get(preset.presetId) === key) {
      return preset.presetId;
    }
  }
  return "custom";
}
