import type { UnityLanguageCatalog } from "./catalog";

type MonacoLike = {
  languages: {
    getLanguages: () => Array<{ id: string }>;
    register: (def: { id: string }) => void;
    setMonarchTokensProvider: (id: string, provider: unknown) => void;
    registerCompletionItemProvider: (id: string, provider: unknown) => { dispose: () => void };
  };
  editor: {
    defineTheme: (name: string, data: unknown) => void;
    setTheme: (name: string) => void;
  };
};

export const SHADER_VIEWER_V2_THEME = "shader-v2-dark";

function ensureLanguage(monaco: MonacoLike, id: string): void {
  const has = monaco.languages.getLanguages().some((item) => item.id === id);
  if (!has) {
    monaco.languages.register({ id });
  }
}

function unique(values: ReadonlyArray<string>): string[] {
  const seen = new Set<string>();
  const out: string[] = [];
  for (const value of values) {
    const normalized = String(value || "").trim();
    if (!normalized || seen.has(normalized)) continue;
    seen.add(normalized);
    out.push(normalized);
  }
  return out;
}

function createTokenProvider(catalog: UnityLanguageCatalog, languageId: "hlsl" | "shaderlab") {
  const hlslKeywords = unique([
    ...catalog.keywords.hlsl.core,
    ...catalog.keywords.hlsl.qualifiers,
    ...catalog.keywords.hlsl.interpolation,
  ]);
  const shaderlabKeywords = unique([
    ...catalog.keywords.shaderlab.commands,
    ...catalog.keywords.shaderlab.propertyAttributes,
  ]);
  const keywords = languageId === "shaderlab" ? unique([...shaderlabKeywords, ...hlslKeywords]) : hlslKeywords;
  const types = catalog.keywords.hlsl.types;
  const attributes = catalog.keywords.hlsl.attributes.map((item) => item.toLowerCase());
  const semantics = catalog.keywords.semantics;
  const pragmas = catalog.keywords.pragmaDirectives.map((item) => item.toLowerCase());
  const propertyAttributes = catalog.keywords.shaderlab.propertyAttributes;

  return {
    defaultToken: "",
    tokenPostfix: ".shader",
    keywords,
    types,
    attributes,
    semantics,
    pragmas,
    propertyAttributes,
    tokenizer: {
      root: [
        [
          /^(\s*#\s*pragma)(\s+)([A-Za-z_][A-Za-z0-9_]*)/,
          [
            "keyword.preprocessor",
            "white",
            { cases: { "@pragmas": "keyword.directive", "@default": "identifier.directive" } },
          ],
        ],
        [
          /^(\s*#\s*include(?:_with_pragmas)?)(\s+)(\"[^\"]+\")/,
          ["keyword.preprocessor", "white", "string.include"],
        ],
        [/^\s*#\s*\w+/, "keyword.preprocessor"],
        [
          /(\[)(\s*)([A-Za-z_][A-Za-z0-9_]*)(\s*(?:\([^\\\]]*\))?)(\s*)(\])/,
          [
            "delimiter",
            "white",
            {
              cases: {
                "@attributes": "keyword.attribute",
                "@propertyAttributes": "keyword.property-attribute",
                "@default": "identifier.attribute",
              },
            },
            "meta.attribute.args",
            "white",
            "delimiter",
          ],
        ],
        [/[{}()[\]]/, "@brackets"],
        [/[<>]/, "@brackets"],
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
        [/[:;,.]/, "delimiter"],
        [
          /[A-Za-z_][\w]*/,
          {
            cases: {
              "@keywords": "keyword",
              "@types": "type",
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

export function registerShaderV2Languages(monaco: MonacoLike, catalog: UnityLanguageCatalog): void {
  ensureLanguage(monaco, "hlsl");
  ensureLanguage(monaco, "shaderlab");

  monaco.languages.setMonarchTokensProvider("hlsl", createTokenProvider(catalog, "hlsl"));
  monaco.languages.setMonarchTokensProvider("shaderlab", createTokenProvider(catalog, "shaderlab"));

  monaco.editor.defineTheme(SHADER_VIEWER_V2_THEME, {
    base: "vs-dark",
    inherit: true,
    rules: [
      { token: "keyword.preprocessor", foreground: "C792EA" },
      { token: "keyword.directive", foreground: "D7BA7D", fontStyle: "bold" },
      { token: "keyword.attribute", foreground: "C792EA", fontStyle: "bold" },
      { token: "keyword.property-attribute", foreground: "9CDCFE", fontStyle: "bold" },
      { token: "identifier.attribute", foreground: "9DA5B4" },
      { token: "meta.attribute.args", foreground: "9DA5B4" },
      { token: "type", foreground: "4EC9B0" },
      { token: "identifier.semantic", foreground: "9CDCFE" },
      { token: "string.include", foreground: "CE9178" },
    ],
    colors: {},
  });
  monaco.editor.setTheme(SHADER_VIEWER_V2_THEME);
}

