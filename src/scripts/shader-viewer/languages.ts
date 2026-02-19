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

const HLSL_KEYWORDS = [
  "cbuffer",
  "struct",
  "return",
  "if",
  "else",
  "for",
  "while",
  "switch",
  "case",
  "default",
  "break",
  "continue",
  "discard",
  "inline",
  "static",
  "const",
  "register",
];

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

const HLSL_INTRINSICS = [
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

const HLSL_SEMANTICS = [
  "SV_Position",
  "SV_Target",
  "SV_Target0",
  "SV_Target1",
  "SV_Depth",
  "SV_VertexID",
  "SV_InstanceID",
  "SV_IsFrontFace",
  "TEXCOORD0",
  "TEXCOORD1",
  "TEXCOORD2",
  "TEXCOORD3",
  "COLOR",
  "POSITION",
  "NORMAL",
  "TANGENT",
];

const SHADERLAB_KEYWORDS = [
  "Shader",
  "Properties",
  "SubShader",
  "Pass",
  "Tags",
  "LOD",
  "Cull",
  "Blend",
  "BlendOp",
  "ColorMask",
  "ZTest",
  "ZWrite",
  "Offset",
  "Stencil",
  "HLSLINCLUDE",
  "ENDHLSL",
  "HLSLPROGRAM",
  "CGPROGRAM",
  "ENDCG",
  "Fallback",
  "CustomEditor",
  "Name",
];

const SHADER_VIEWER_THEME = "shader-vs-dark";

type TokenProviderConfig = {
  keywords: string[];
  types: string[];
  intrinsics: string[];
  semantics: string[];
};

function createTokenProvider(config: TokenProviderConfig) {
  return {
    defaultToken: "",
    tokenPostfix: ".shader",
    keywords: config.keywords,
    types: config.types,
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
        [/[{}()[\]]/, "@brackets"],
        [/[<>]/, "@brackets"],
        [/[:;,.]/, "delimiter"],
        [/\/\/.*$/, "comment"],
        [/\/\*/, "comment", "@comment"],
        [/"([^"\\]|\\.)*$/, "string.invalid"],
        [/"/, "string", "@string"],
        [/\d+\.\d+([eE][\-+]?\d+)?[fFhH]?/, "number.float"],
        [/0[xX][0-9a-fA-F]+/, "number.hex"],
        [/\d+[uUlL]?/, "number"],
        [
          /(:\s*)([A-Za-z_][A-Za-z0-9_]*)/,
          ["delimiter", { cases: { "@semantics": "identifier.semantic", "@default": "identifier" } }],
        ],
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
        [/\b[A-Z][A-Z0-9_]{2,}\b/, "identifier.macro"],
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

export function registerShaderLanguages(monaco: MonacoLike): void {
  ensureLanguage(monaco, "hlsl");
  ensureLanguage(monaco, "shaderlab");

  monaco.languages.setMonarchTokensProvider(
    "hlsl",
    createTokenProvider({
      keywords: HLSL_KEYWORDS,
      types: HLSL_TYPES,
      intrinsics: HLSL_INTRINSICS,
      semantics: HLSL_SEMANTICS,
    }),
  );
  monaco.languages.setMonarchTokensProvider(
    "shaderlab",
    createTokenProvider({
      keywords: [...SHADERLAB_KEYWORDS, ...HLSL_KEYWORDS],
      types: HLSL_TYPES,
      intrinsics: HLSL_INTRINSICS,
      semantics: HLSL_SEMANTICS,
    }),
  );

  monaco.editor.defineTheme(SHADER_VIEWER_THEME, {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "comment", foreground: "6A9955" },
      { token: "keyword", foreground: "569CD6" },
      { token: "keyword.preprocessor", foreground: "C586C0" },
      { token: "type", foreground: "4EC9B0" },
      { token: "string", foreground: "CE9178" },
      { token: "string.include", foreground: "CE9178" },
      { token: "number", foreground: "B5CEA8" },
      { token: "identifier.function", foreground: "DCDCAA" },
      { token: "identifier.intrinsic", foreground: "4FC1FF" },
      { token: "identifier.macro", foreground: "C586C0" },
      { token: "identifier.macro.definition", foreground: "D8A4D4", fontStyle: "bold" },
      { token: "identifier.semantic", foreground: "9CDCFE" },
    ],
    colors: {
      "editor.background": "#1e1e1e",
      "editorGutter.background": "#1e1e1e",
      "editorLineNumber.foreground": "#858585",
      "editorLineNumber.activeForeground": "#c6c6c6",
      "editorHoverWidget.background": "#252526",
      "editorHoverWidget.foreground": "#d4d4d4",
      "editorHoverWidget.border": "#454545",
      "editorWidget.background": "#252526",
      "editorWidget.border": "#454545",
      "editorSuggestWidget.background": "#252526",
      "editorSuggestWidget.border": "#454545",
      "editorSuggestWidget.foreground": "#d4d4d4",
      "editorSuggestWidget.selectedBackground": "#094771",
    },
  });
  monaco.editor.setTheme(SHADER_VIEWER_THEME);
}
