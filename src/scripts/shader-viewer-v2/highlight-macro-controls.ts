export const HIGHLIGHT_EXTERNAL_MACRO_STORAGE_KEY = "shader-viewer-v2.highlight.externalMacros.v1";
export const HIGHLIGHT_EXTERNAL_MACRO_SCHEMA_VERSION = 1;
export const HIGHLIGHT_MACRO_EXPORT_FILE_NAME = "shader-viewer-v2-highlight-macros.json";
export const DEFAULT_HIGHLIGHT_MACRO_PRESET_ID = "baseline-none";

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
  | "baseline-none"
  | "lit-default"
  | "unlit-default"
  | "complexlit-default"
  | "terrain-lit-default"
  | "lit-lightmapped"
  | "lit-forwardplus"
  | "lit-probe-volumes-l1"
  | "lit-probe-volumes-l2"
  | "custom";

export type HighlightMacroPresetDescriptor = {
  presetId: Exclude<HighlightMacroPresetId, "custom">;
  macroNames: readonly string[];
};

export type PersistedHighlightMacroSettings = {
  schemaVersion: number;
  selectedPresetId: string;
  enabledMacros: string[];
  savedCustomMacros?: string[];
};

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
      "_CLUSTER_LIGHT_LOOP",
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
      "_SCREEN_SPACE_OCCLUSION",
      "_SCREEN_SPACE_IRRADIANCE",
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
      "_CLEARCOAT",
      "_CLEARCOATMAP",
      "_MASKMAP",
      "_TERRAIN_BLEND_HEIGHT",
      "_TERRAIN_INSTANCED_PERPIXEL_NORMAL",
    ],
  },
  {
    groupId: "engine-platform",
    macroNames: [
      "UNITY_INSTANCING_ENABLED",
      "UNITY_PROCEDURAL_INSTANCING_ENABLED",
      "UNITY_DOTS_INSTANCING_ENABLED",
      "UNITY_STEREO_INSTANCING_ENABLED",
      "UNITY_STEREO_MULTIVIEW_ENABLED",
      "UNITY_COLORSPACE_GAMMA",
      "UNITY_UV_STARTS_AT_TOP",
      "UNITY_REVERSED_Z",
      "SHADER_API_D3D11",
      "SHADER_API_GLES3",
      "SHADER_API_GLCORE",
      "SHADER_API_VULKAN",
      "SHADER_API_METAL",
      "SHADER_API_WEBGPU",
      "SHADER_API_SWITCH",
      "SHADER_API_SWITCH2",
    ],
  },
] as const satisfies readonly Array<{
  groupId: HighlightMacroBuiltinGroupId;
  macroNames: readonly string[];
}>;

export const HIGHLIGHT_BUILTIN_MACRO_NAMES = HIGHLIGHT_BUILTIN_MACRO_GROUPS.flatMap((group) => [...group.macroNames]);

const LIT_DEFAULT_MACROS = [
  "SHADER_API_D3D11",
  "UNITY_UV_STARTS_AT_TOP",
  "UNITY_REVERSED_Z",
  "UNITY_INSTANCING_ENABLED",
  "_MAIN_LIGHT_SHADOWS",
  "_SHADOWS_SOFT",
  "_ADDITIONAL_LIGHTS",
  "_ADDITIONAL_LIGHT_SHADOWS",
] as const;

export const HIGHLIGHT_MACRO_PRESETS = [
  {
    presetId: "baseline-none",
    macroNames: [],
  },
  {
    presetId: "lit-default",
    macroNames: [...LIT_DEFAULT_MACROS],
  },
  {
    presetId: "unlit-default",
    macroNames: [
      "SHADER_API_D3D11",
      "UNITY_UV_STARTS_AT_TOP",
      "UNITY_REVERSED_Z",
    ],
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
      "_CLUSTER_LIGHT_LOOP",
      "_LIGHT_LAYERS",
      "_LIGHT_COOKIES",
      "_SCREEN_SPACE_OCCLUSION",
      "_SCREEN_SPACE_IRRADIANCE",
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

const builtinMacroNameSet = new Set(HIGHLIGHT_BUILTIN_MACRO_NAMES);
const builtinMacroOrder = new Map(HIGHLIGHT_BUILTIN_MACRO_NAMES.map((name, index) => [name, index]));
const builtinMacroGroupByName = new Map(
  HIGHLIGHT_BUILTIN_MACRO_GROUPS.flatMap((group) => group.macroNames.map((name) => [name, group.groupId] as const)),
);
const presetDescriptorById = new Map(
  HIGHLIGHT_MACRO_PRESETS.map((preset) => [preset.presetId, preset] as const),
);
const presetKeyById = new Map(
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
    const normalized = String(value || "").trim();
    if (!normalized || !isHighlightMacroToken(normalized)) continue;
    out.add(normalized);
  }
  return [...out].sort(compareHighlightMacroNames);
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
