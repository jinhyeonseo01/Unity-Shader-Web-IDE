import type {
  ViewerV2Binding,
  ViewerV2BranchState,
  ViewerV2Diagnostic,
  ViewerV2DomainKind,
  ViewerV2LocalScope,
  ViewerV2Reference,
  ViewerV2Symbol,
  ViewerV2TypeRef,
  ViewerV2OutlineItem,
  ViewerV2BlockMapEntry,
  ViewerV2SourceMapEntry,
} from "../types";
import type { UnityLanguageCatalog } from "../language/catalog";
import type { SemanticIrDocument } from "./semantic-ir/types";

export type ParsedToken = {
  name: string;
  line: number;
  startCol: number;
  endCol: number;
  hint: "value" | "type" | "function" | "macro" | "semantic" | "pragma" | "include" | "attribute";
};

export type AstSnapshot = {
  parser: "fallback-regex" | "external-grammar" | "token-only";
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

export type PreprocessBranchFrame = {
  startLine: number;
  endLine: number;
  directive: "if" | "ifdef" | "ifndef" | "elif" | "else" | "region";
  guardExpr: string | null;
  branchState: ViewerV2BranchState;
};

export type PreprocessLineState = {
  line: number;
  branchState: ViewerV2BranchState;
  guardExpr: string | null;
};

export type PreprocessActiveDefine = {
  name: string;
  source: "external" | "directive";
  kind: "object" | "function" | "external";
  originFileId: string | null;
  line: number | null;
  guardExpr: string | null;
  replacementText: string | null;
  parameters: string[] | null;
};

export type PreprocessState = {
  activeLines: Set<number>;
  inactiveLines: Set<number>;
  externalDefines: Set<string>;
  defines: Set<string>;
  activeDefineTable: Map<string, PreprocessActiveDefine>;
  includeDirectives: PreprocessIncludeDirective[];
  hasUnbalancedConditionals: boolean;
  branchFrames: PreprocessBranchFrame[];
  lineStates: Map<number, PreprocessLineState>;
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
  semanticIr: SemanticIrDocument;
  degradedMode: boolean;
  degradedReason?: string | null;
};

export type ProjectIndexConfig = {
  schemaVersion: "4.0";
  projectSnapshotId?: string | null;
  catalog: UnityLanguageCatalog;
  files: Array<{ fileId: string; language: "hlsl" | "shaderlab"; lineCount: number }>;
  domains: Record<ViewerV2DomainKind, {
    symbols: ViewerV2Symbol[];
    references: ViewerV2Reference[];
  }>;
  types: ViewerV2TypeRef[];
  bindings: ViewerV2Binding[];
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
