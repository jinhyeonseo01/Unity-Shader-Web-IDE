import type {
  ViewerV2Diagnostic,
  ViewerV2LocalScope,
  ViewerV2Reference,
  ViewerV2Symbol,
  ViewerV2OutlineItem,
  ViewerV2BlockMapEntry,
  ViewerV2SourceMapEntry,
} from "../types";
import type { UnityLanguageCatalog } from "../language/catalog";

export type ParsedToken = {
  name: string;
  line: number;
  startCol: number;
  endCol: number;
  hint: "value" | "type" | "function" | "macro" | "semantic" | "pragma" | "include" | "attribute";
};

export type AstSnapshot = {
  parser: "fallback-regex" | "external-grammar";
  sourceHash: string;
  lineCount: number;
  version: number;
};

export type PreprocessIncludeDirective = {
  line: number;
  literal: string;
  kind: "include" | "include_with_pragmas";
  active: boolean;
  targetFileId?: string | null;
};

export type PreprocessState = {
  activeLines: Set<number>;
  inactiveLines: Set<number>;
  defines: Set<string>;
  includeDirectives: PreprocessIncludeDirective[];
  hasUnbalancedConditionals: boolean;
};

export type SemanticTokenEntry = {
  line: number;
  startCol: number;
  length: number;
  tokenType: string;
  tokenModifiers?: string[];
};

export type DocumentIndex = {
  fileId: string;
  language: "hlsl" | "shaderlab";
  version: number;
  ast: AstSnapshot;
  preprocess: PreprocessState;
  source: string;
  lines: string[];
  symbols: ViewerV2Symbol[];
  references: ViewerV2Reference[];
  diagnostics: ViewerV2Diagnostic[];
  outline: ViewerV2OutlineItem[];
  tokens: ParsedToken[];
  blockMap: ViewerV2BlockMapEntry[];
  sourceMap: ViewerV2SourceMapEntry[];
  localScopes: ViewerV2LocalScope[];
};

export type ProjectIndexConfig = {
  catalog: UnityLanguageCatalog;
  files: Array<{ fileId: string; language: "hlsl" | "shaderlab"; lineCount: number }>;
  symbols: ViewerV2Symbol[];
  references: ViewerV2Reference[];
  includeGraph: Array<{
    sourceFileId?: string;
    fileId?: string;
    literal?: string;
    target: string;
    kind: "include" | "include_with_pragmas";
    languageContext: "hlsl" | "embedded-hlsl" | "shaderlab";
    range: { start: { line: number; col: number }; end: { line: number; col: number } };
  }>;
};
