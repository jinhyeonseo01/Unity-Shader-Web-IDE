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

export type DocumentIndex = {
  fileId: string;
  language: "hlsl" | "shaderlab";
  version: number;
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
