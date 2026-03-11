"use strict";
Object.defineProperty(exports, "__esModule", { value: true });
exports.HIGHLIGHT_MACRO_PRESETS = exports.HIGHLIGHT_BUILTIN_MACRO_NAMES = exports.HIGHLIGHT_INCLUDE_WITH_PRAGMAS_HELPERS = exports.HIGHLIGHT_BUILTIN_MACRO_GROUPS = exports.HIGHLIGHT_MACRO_SECTION_ORDER = exports.HIGHLIGHT_MACRO_TOKEN_REGEX = exports.DEFAULT_HIGHLIGHT_MACRO_PRESET_ID = exports.HIGHLIGHT_MACRO_EXPORT_FILE_NAME = exports.HIGHLIGHT_EXTERNAL_MACRO_SCHEMA_VERSION = exports.HIGHLIGHT_EXTERNAL_MACRO_STORAGE_KEY = void 0;
exports.isHighlightMacroToken = isHighlightMacroToken;
exports.normalizeMacroTokenList = normalizeMacroTokenList;
exports.compareHighlightMacroNames = compareHighlightMacroNames;
exports.isBuiltInHighlightMacro = isBuiltInHighlightMacro;
exports.getHighlightMacroBuiltinGroup = getHighlightMacroBuiltinGroup;
exports.getHighlightPresetDescriptor = getHighlightPresetDescriptor;
exports.resolveHighlightPresetMacros = resolveHighlightPresetMacros;
exports.detectHighlightMacroPresetId = detectHighlightMacroPresetId;
exports.HIGHLIGHT_EXTERNAL_MACRO_STORAGE_KEY = "shader-viewer-v2.highlight.externalMacros.v1";
exports.HIGHLIGHT_EXTERNAL_MACRO_SCHEMA_VERSION = 2;
exports.HIGHLIGHT_MACRO_EXPORT_FILE_NAME = "shader-viewer-v2-highlight-macros.json";
exports.DEFAULT_HIGHLIGHT_MACRO_PRESET_ID = "default-engine";
exports.HIGHLIGHT_MACRO_TOKEN_REGEX = /^[A-Za-z_][A-Za-z0-9_]*$/;
exports.HIGHLIGHT_MACRO_SECTION_ORDER = [
    "current-context",
    "urp-lighting",
    "gi-probe",
    "material-surface",
    "engine-platform",
    "saved-custom",
];
exports.HIGHLIGHT_BUILTIN_MACRO_GROUPS = [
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
            "UNITY_INSTANCING_ENABLED",
            "UNITY_PROCEDURAL_INSTANCING_ENABLED",
            "UNITY_DOTS_INSTANCING_ENABLED",
            "UNITY_STEREO_INSTANCING_ENABLED",
            "UNITY_STEREO_MULTIVIEW_ENABLED",
            "UNITY_COLORSPACE_GAMMA",
            "UNITY_UV_STARTS_AT_TOP",
            "UNITY_REVERSED_Z",
            "DOTS_INSTANCING_ON",
            "SHADER_API_D3D11",
            "SHADER_API_GLES3",
            "SHADER_API_GLCORE",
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
];
exports.HIGHLIGHT_INCLUDE_WITH_PRAGMAS_HELPERS = [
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
];
exports.HIGHLIGHT_BUILTIN_MACRO_NAMES = exports.HIGHLIGHT_BUILTIN_MACRO_GROUPS.flatMap((group) => [...group.macroNames]);
const ENGINE_DEFAULT_MACROS = [
    "SHADER_API_D3D11",
    "UNITY_UV_STARTS_AT_TOP",
    "UNITY_REVERSED_Z",
];
const LIT_DEFAULT_MACROS = [
    ...ENGINE_DEFAULT_MACROS,
    "UNITY_INSTANCING_ENABLED",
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
];
exports.HIGHLIGHT_MACRO_PRESETS = [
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
];
const builtinMacroNameSet = new Set(exports.HIGHLIGHT_BUILTIN_MACRO_NAMES);
const builtinMacroOrder = new Map(exports.HIGHLIGHT_BUILTIN_MACRO_NAMES.map((name, index) => [name, index]));
const builtinMacroGroupByName = new Map(exports.HIGHLIGHT_BUILTIN_MACRO_GROUPS.flatMap((group) => group.macroNames.map((name) => [name, group.groupId])));
const presetDescriptorById = new Map(exports.HIGHLIGHT_MACRO_PRESETS.map((preset) => [preset.presetId, preset]));
const presetKeyById = new Map(exports.HIGHLIGHT_MACRO_PRESETS.map((preset) => [
    preset.presetId,
    normalizeMacroTokenList(preset.macroNames).join("\u0000"),
]));
function isHighlightMacroToken(value) {
    return exports.HIGHLIGHT_MACRO_TOKEN_REGEX.test(String(value || "").trim());
}
function normalizeMacroTokenList(values) {
    const out = new Set();
    if (!values)
        return [];
    for (const value of values) {
        const normalized = String(value || "").trim();
        if (!normalized || !isHighlightMacroToken(normalized))
            continue;
        out.add(normalized);
    }
    return [...out].sort(compareHighlightMacroNames);
}
function compareHighlightMacroNames(a, b) {
    const left = String(a || "").trim();
    const right = String(b || "").trim();
    const leftIndex = builtinMacroOrder.get(left);
    const rightIndex = builtinMacroOrder.get(right);
    if (typeof leftIndex === "number" && typeof rightIndex === "number") {
        return leftIndex - rightIndex;
    }
    if (typeof leftIndex === "number")
        return -1;
    if (typeof rightIndex === "number")
        return 1;
    return left.localeCompare(right, "en", { sensitivity: "base" });
}
function isBuiltInHighlightMacro(name) {
    return builtinMacroNameSet.has(String(name || "").trim());
}
function getHighlightMacroBuiltinGroup(name) {
    return builtinMacroGroupByName.get(String(name || "").trim()) || null;
}
function getHighlightPresetDescriptor(presetId) {
    if (presetId === "custom")
        return null;
    return presetDescriptorById.get(presetId) || null;
}
function resolveHighlightPresetMacros(presetId) {
    const descriptor = getHighlightPresetDescriptor(presetId);
    return descriptor ? normalizeMacroTokenList(descriptor.macroNames) : [];
}
function detectHighlightMacroPresetId(values) {
    const key = normalizeMacroTokenList(values).join("\u0000");
    for (const preset of exports.HIGHLIGHT_MACRO_PRESETS) {
        if (presetKeyById.get(preset.presetId) === key) {
            return preset.presetId;
        }
    }
    return "custom";
}
