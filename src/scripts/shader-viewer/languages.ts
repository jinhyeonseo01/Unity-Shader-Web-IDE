type MonacoLike = {
  languages: {
    getLanguages: () => Array<{ id: string }>;
    register: (def: { id: string }) => void;
    setMonarchTokensProvider: (id: string, provider: unknown) => void;
  };
  editor: {
    defineTheme: (themeName: string, data: unknown) => void;
    setTheme: (themeName: string) => void;
  };
};

function mergeUniqueTokens(...groups: ReadonlyArray<ReadonlyArray<string>>): string[] {
  const seen = new Set<string>();
  const output: string[] = [];
  for (const group of groups) {
    for (const raw of group) {
      const value = String(raw || "").trim();
      if (!value || seen.has(value)) continue;
      seen.add(value);
      output.push(value);
    }
  }
  return output;
}

// Keep HLSL keywords grouped by role so future doc-driven updates are local and reviewable.
const HLSL_CONTROL_FLOW_KEYWORDS = [
  "if",
  "else",
  "for",
  "while",
  "do",
  "switch",
  "case",
  "default",
  "break",
  "continue",
  "return",
  "discard",
];

const HLSL_PARAMETER_AND_STORAGE_KEYWORDS = [
  "in",
  "out",
  "inout",
  "uniform",
  "const",
  "static",
  "inline",
  "extern",
  "volatile",
  "shared",
  "groupshared",
  "precise",
  "register",
  "packoffset",
  "row_major",
  "column_major",
];

const HLSL_INTERPOLATION_KEYWORDS = [
  "centroid",
  "linear",
  "noperspective",
  "nointerpolation",
  "sample",
];

const HLSL_DECLARATION_KEYWORDS = [
  "cbuffer",
  "struct",
  "typedef",
  "namespace",
  "true",
  "false",
];

const HLSL_KEYWORDS = mergeUniqueTokens(
  HLSL_CONTROL_FLOW_KEYWORDS,
  HLSL_PARAMETER_AND_STORAGE_KEYWORDS,
  HLSL_INTERPOLATION_KEYWORDS,
  HLSL_DECLARATION_KEYWORDS,
);

const HLSL_BRANCHING_ATTRIBUTES = [
  "branch",
  "flatten",
  "loop",
  "unroll",
  "fastopt",
  "allow_uav_condition",
];

const HLSL_PIPELINE_ATTRIBUTES = [
  "domain",
  "earlydepthstencil",
  "instance",
  "maxtessfactor",
  "maxvertexcount",
  "numthreads",
  "outputcontrolpoints",
  "outputtopology",
  "partitioning",
  "patchconstantfunc",
];

const HLSL_ATTRIBUTES = mergeUniqueTokens(HLSL_BRANCHING_ATTRIBUTES, HLSL_PIPELINE_ATTRIBUTES);

function createNumericTypeVariants(base: string): string[] {
  const variants: string[] = [base];
  for (let n = 2; n <= 4; n += 1) {
    variants.push(`${base}${n}`);
  }
  for (let rows = 2; rows <= 4; rows += 1) {
    for (let cols = 2; cols <= 4; cols += 1) {
      variants.push(`${base}${rows}x${cols}`);
    }
  }
  return variants;
}

const HLSL_TYPES = [
  "void",
  ...createNumericTypeVariants("bool"),
  ...createNumericTypeVariants("int"),
  ...createNumericTypeVariants("uint"),
  ...createNumericTypeVariants("half"),
  ...createNumericTypeVariants("float"),
  ...createNumericTypeVariants("double"),
  ...createNumericTypeVariants("real"),
  ...createNumericTypeVariants("min16float"),
  ...createNumericTypeVariants("min16int"),
  ...createNumericTypeVariants("min16uint"),
  ...createNumericTypeVariants("min10float"),
  "float16_t",
  "int16_t",
  "uint16_t",
  "int64_t",
  "uint64_t",
  "dword",
  "sampler",
  "sampler1D",
  "sampler2D",
  "sampler3D",
  "samplerCUBE",
  "SamplerState",
  "SamplerComparisonState",
  "Buffer",
  "RWBuffer",
  "ByteAddressBuffer",
  "RWByteAddressBuffer",
  "StructuredBuffer",
  "RWStructuredBuffer",
  "AppendStructuredBuffer",
  "ConsumeStructuredBuffer",
  "Texture1D",
  "Texture1DArray",
  "Texture2D",
  "Texture2DArray",
  "Texture2DMS",
  "Texture2DMSArray",
  "Texture3D",
  "TextureCube",
  "TextureCubeArray",
  "RWTexture1D",
  "RWTexture1DArray",
  "RWTexture2D",
  "RWTexture2DArray",
  "RWTexture3D",
  "InputPatch",
  "OutputPatch",
  "PointStream",
  "LineStream",
  "TriangleStream",
];

const HLSL_INTRINSICS_FALLBACK = [
  "abs",
  "acos",
  "all",
  "any",
  "asin",
  "atan",
  "ceil",
  "clamp",
  "cos",
  "cross",
  "ddx",
  "ddy",
  "distance",
  "dot",
  "exp",
  "floor",
  "frac",
  "fwidth",
  "lerp",
  "log",
  "max",
  "min",
  "mul",
  "normalize",
  "pow",
  "reflect",
  "refract",
  "rsqrt",
  "saturate",
  "sign",
  "sin",
  "smoothstep",
  "sqrt",
  "step",
  "tan",
  "tex2D",
  "tex2Dlod",
];

type RegisterShaderLanguagesOptions = {
  intrinsics?: string[];
};

function resolveIntrinsicKeywords(customIntrinsics?: string[]): string[] {
  const source = Array.isArray(customIntrinsics) && customIntrinsics.length > 0
    ? customIntrinsics
    : HLSL_INTRINSICS_FALLBACK;

  const unique = new Set<string>();
  const output: string[] = [];
  for (const raw of source) {
    const value = typeof raw === "string" ? raw.trim() : "";
    if (!value || unique.has(value)) continue;
    unique.add(value);
    output.push(value);
  }
  return output;
}

const HLSL_TEXCOORD_SEMANTICS = Array.from({ length: 16 }, (_, index) => `TEXCOORD${index}`);

const HLSL_SEMANTICS = [
  "SV_Position",
  "SV_POSITION",
  "SV_Target",
  "SV_TARGET",
  "SV_Target0",
  "SV_TARGET0",
  "SV_Target1",
  "SV_TARGET1",
  "SV_Target2",
  "SV_TARGET2",
  "SV_Target3",
  "SV_TARGET3",
  "SV_Depth",
  "SV_DEPTH",
  "SV_VertexID",
  "SV_VERTEXID",
  "SV_InstanceID",
  "SV_INSTANCEID",
  "SV_IsFrontFace",
  "SV_ISFRONTFACE",
  ...HLSL_TEXCOORD_SEMANTICS,
  "COLOR",
  "COLOR0",
  "COLOR1",
  "POSITION",
  "POSITIONT",
  "NORMAL",
  "TANGENT",
  "BINORMAL",
  "BLENDINDICES",
  "BLENDWEIGHT",
  "TESSFACTOR",
  "VFACE",
  "VPOS",
  "DEPTH",
  "SAMPLE",
  "FOG",
  "PSIZE",
];

const SHADERLAB_KEYWORDS = [
  "Shader",
  "Properties",
  "Category",
  "SubShader",
  "Pass",
  "UsePass",
  "GrabPass",
  "Tags",
  "PackageRequirements",
  "LOD",
  "Cull",
  "ZClip",
  "Blend",
  "BlendOp",
  "AlphaToMask",
  "Conservative",
  "ColorMask",
  "ZTest",
  "ZWrite",
  "Offset",
  "Stencil",
  "HLSLINCLUDE",
  "CGINCLUDE",
  "ENDHLSL",
  "HLSLPROGRAM",
  "CGPROGRAM",
  "ENDCG",
  "Fallback",
  "FallBack",
  "CustomEditor",
  "Name",
];

export const SHADER_VIEWER_THEME = "shader-vs-dark";

type TokenProviderConfig = {
  keywords: string[];
  types: string[];
  attributes: string[];
  intrinsics: string[];
  semantics: string[];
};

function createTokenProvider(config: TokenProviderConfig) {
  return {
    defaultToken: "",
    tokenPostfix: ".shader",
    keywords: config.keywords,
    types: config.types,
    attributes: config.attributes,
    intrinsics: config.intrinsics,
    semantics: config.semantics,
    tokenizer: {
      root: [
        [
          /^(\s*#\s*define)(\s+)([A-Za-z_][A-Za-z0-9_]*)/,
          ["keyword.preprocessor", "white", "identifier.macro.definition"],
        ],
        [
          /^(\s*#\s*include(?:_with_pragmas)?)(\s+)(\"[^\"]+\")/,
          ["keyword.preprocessor", "white", "string.include"],
        ],
        [/^\s*#\s*\w+/, "keyword.preprocessor"],
        // Highlight bracket-style HLSL attributes, including optional argument lists.
        [
          /(\[)(\s*)([A-Za-z_][A-Za-z0-9_]*)(\s*(?:\([^\\\]]*\))?)(\s*)(\])/,
          [
            "delimiter",
            "white",
            { cases: { "@attributes": "keyword.attribute", "@default": "identifier.attribute" } },
            "meta.attribute.args",
            "white",
            "delimiter",
          ],
        ],
        [/[{}()[\]]/, "@brackets"],
        [/[<>]/, "@brackets"],
        [
          /(:\s*)(SV_[A-Za-z0-9_]+)/,
          ["delimiter", "identifier.semantic"],
        ],
        [
          /(:\s*)(TEXCOORD\d+|COLOR\d*|POSITIONT?|NORMAL|TANGENT|BINORMAL|BLENDINDICES\d*|BLENDWEIGHT\d*|TESSFACTOR\d*|VFACE|VPOS|DEPTH\d*|SAMPLE\d*|FOG|PSIZE)/,
          ["delimiter", "identifier.semantic"],
        ],
        [
          /(:\s*)([A-Za-z_][A-Za-z0-9_]*)/,
          ["delimiter", { cases: { "@semantics": "identifier.semantic", "@default": "identifier" } }],
        ],
        [/[:;,.]/, "delimiter"],
        [/\/\/.*$/, "comment"],
        [/\/\*/, "comment", "@comment"],
        [/"([^"\\]|\\.)*$/, "string.invalid"],
        [/"/, "string", "@string"],
        [/\d+\.\d+([eE][\-+]?\d+)?[fFhH]?/, "number.float"],
        [/0[xX][0-9a-fA-F]+/, "number.hex"],
        [/\d+[uUlL]?/, "number"],
        [/\b(?:[A-Z][A-Z0-9_]{2,}|_+[A-Z0-9_]{2,})\b/, "identifier.macro"],
        [
          /[A-Za-z_][\w]*(?=\s*\()/,
          {
            cases: {
              "@keywords": "keyword",
              "@types": "type",
              "@intrinsics": "identifier.intrinsic",
              "@default": "identifier.function",
            },
          },
        ],
        [
          /[A-Za-z_][\w]*/,
          {
            cases: {
              "@keywords": "keyword",
              "@types": "type",
              "@intrinsics": "identifier.intrinsic",
              "@default": "identifier",
            },
          },
        ],
      ],
      comment: [
        [/[^/*]+/, "comment"],
        [/\*\//, "comment", "@pop"],
        [/[/*]/, "comment"],
      ],
      string: [
        [/[^\\"]+/, "string"],
        [/\\./, "string.escape"],
        [/"/, "string", "@pop"],
      ],
    },
  };
}

function ensureLanguage(monaco: MonacoLike, id: string): void {
  const hasLanguage = monaco.languages.getLanguages().some((entry) => entry.id === id);
  if (!hasLanguage) {
    monaco.languages.register({ id });
  }
}

export function registerShaderLanguages(monaco: MonacoLike, options?: RegisterShaderLanguagesOptions): void {
  ensureLanguage(monaco, "hlsl");
  ensureLanguage(monaco, "shaderlab");
  const intrinsicKeywords = resolveIntrinsicKeywords(options?.intrinsics);

  monaco.languages.setMonarchTokensProvider(
    "hlsl",
    createTokenProvider({
      keywords: HLSL_KEYWORDS,
      types: HLSL_TYPES,
      attributes: HLSL_ATTRIBUTES,
      intrinsics: intrinsicKeywords,
      semantics: HLSL_SEMANTICS,
    }),
  );
  monaco.languages.setMonarchTokensProvider(
    "shaderlab",
    createTokenProvider({
      keywords: [...SHADERLAB_KEYWORDS, ...HLSL_KEYWORDS],
      types: HLSL_TYPES,
      attributes: HLSL_ATTRIBUTES,
      intrinsics: intrinsicKeywords,
      semantics: HLSL_SEMANTICS,
    }),
  );

  // Keep VS dark as the base palette, but restore shader-specific token emphasis.
  monaco.editor.defineTheme(SHADER_VIEWER_THEME, {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "keyword.preprocessor", foreground: "C792EA" },
      { token: "keyword.attribute", foreground: "C792EA", fontStyle: "bold" },
      { token: "identifier.attribute", foreground: "9DA5B4" },
      { token: "meta.attribute.args", foreground: "9DA5B4" },
      { token: "type", foreground: "4EC9B0" },
      { token: "identifier.function", foreground: "DCDCAA" },
      { token: "identifier.intrinsic", foreground: "4FC1FF" },
      { token: "identifier.macro", foreground: "DDB6F2" },
      { token: "identifier.macro.definition", foreground: "EEC6FF", fontStyle: "bold" },
      { token: "identifier.semantic", foreground: "9CDCFE" },
      { token: "string.include", foreground: "CE9178" },
    ],
    colors: {},
  });
  monaco.editor.setTheme(SHADER_VIEWER_THEME);
}
