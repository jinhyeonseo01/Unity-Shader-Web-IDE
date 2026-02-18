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
  "SamplerState",
  "Texture2D",
  "Texture2DArray",
  "TextureCube",
  "RWTexture2D",
  "RWTexture2DArray",
  "RWStructuredBuffer",
  "StructuredBuffer",
  "ByteAddressBuffer",
  "float",
  "float2",
  "float3",
  "float4",
  "half",
  "half2",
  "half3",
  "half4",
  "int",
  "uint",
  "bool",
  "void",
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

function createTokenProvider(keywords: string[]) {
  return {
    defaultToken: "",
    tokenPostfix: ".shader",
    keywords,
    tokenizer: {
      root: [
        [/^\s*#\s*\w+/, "keyword.preprocessor"],
        [/[{}()[\]]/, "@brackets"],
        [/[<>](?!@symbols)/, "@brackets"],
        [/[:;,.]/, "delimiter"],
        [/\/\/.*$/, "comment"],
        [/\/\*/, "comment", "@comment"],
        [/"([^"\\]|\\.)*$/, "string.invalid"],
        [/"/, "string", "@string"],
        [/\d+\.\d+([eE][\-+]?\d+)?[fFhH]?/, "number.float"],
        [/0[xX][0-9a-fA-F]+/, "number.hex"],
        [/\d+[uUlL]?/, "number"],
        [/[A-Za-z_][\w]*/, { cases: { "@keywords": "keyword", "@default": "identifier" } }],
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

  monaco.languages.setMonarchTokensProvider("hlsl", createTokenProvider(HLSL_KEYWORDS));
  monaco.languages.setMonarchTokensProvider(
    "shaderlab",
    createTokenProvider([...SHADERLAB_KEYWORDS, ...HLSL_KEYWORDS]),
  );

  monaco.editor.defineTheme("shader-viewer-theme", {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "keyword", foreground: "79C0FF" },
      { token: "keyword.preprocessor", foreground: "F2CC60" },
      { token: "identifier", foreground: "D7E2F2" },
      { token: "comment", foreground: "6E7F99" },
      { token: "string", foreground: "A5D6A7" },
      { token: "number", foreground: "FFCC80" },
      { token: "number.float", foreground: "FFCC80" },
    ],
    colors: {
      "editor.background": "#0E1728",
      "editor.foreground": "#D7E2F2",
      "editorLineNumber.foreground": "#4B5C78",
      "editorLineNumber.activeForeground": "#9FB0CC",
      "editor.selectionBackground": "#335C9A66",
      "editor.inactiveSelectionBackground": "#274A8066",
      "editor.lineHighlightBackground": "#18243B",
      "editorCursor.foreground": "#84C4FF",
    },
  });
  monaco.editor.setTheme("shader-viewer-theme");
}
