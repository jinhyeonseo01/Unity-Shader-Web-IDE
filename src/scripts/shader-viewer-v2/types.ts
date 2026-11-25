export type Position = {
  line: number;
  col: number;
};

export type Range = {
  start: Position;
  end: Position;
};

export type ViewerV2FileLanguage = "hlsl" | "shaderlab";

export type ViewerV2FileEntry = {
  fileId: string;
  fileKey: string;
  displayPath: string;
  language: ViewerV2FileLanguage;
  lineCount: number;
  symbolCount: number;
  outlineCount: number;
  includesCount: number;
  filePath: string;
};

export type ViewerV2SymbolKind =
  | "function"
  | "macro"
  | "struct"
  | "field"
  | "cbuffer"
  | "parameter"
  | "variable"
  | "type-alias"
  | "pragma"
  | "include"
  | "pass"
  | "subshader"
  | "properties"
  | "intrinsic"
  | "semantic"
  | "unity-macro"
  | "unity-shader-variable";

export type ViewerV2ReferenceKind = "definition" | "read" | "write" | "call" | "include" | "attribute";

export type ViewerV2SourceKind = "user" | "builtin" | "generated";
export type ViewerV2BranchState = "active" | "inactive" | "unknown";

export type ViewerV2TypeRefKind =
  | "primitive"
  | "vector"
  | "matrix"
  | "struct"
  | "array"
  | "alias"
  | "functionReturn"
  | "unknown";

export type ViewerV2TypeRef = {
  typeRefId: string;
  kind: ViewerV2TypeRefKind;
  name: string;
  elementTypeId?: string | null;
  rows?: number | null;
  cols?: number | null;
  arraySize?: number | null;
  targetTypeId?: string | null;
  qualifiedKey?: string;
  sourceFileId?: string | null;
  sourceScopeId?: string | null;
};

export type ViewerV2BindingDeclKind =
  | "local"
  | "param"
  | "global"
  | "field"
  | "function"
  | "macro"
  | "include"
  | "type";

export type ViewerV2Binding = {
  bindingId: string;
  fileId: string;
  name: string;
  scopeId: string;
  declKind: ViewerV2BindingDeclKind;
  typeRefId: string;
  declRange: Range;
  symbolId?: string | null;
  containerBindingId?: string | null;
};

export type ViewerV2Symbol = {
  symbolId: string;
  symbolKey?: string;
  fileId: string;
  kind: ViewerV2SymbolKind;
  name: string;
  range: Range;
  detail?: string;
  signature?: string;
  hover?: string;
  scopeId?: string | null;
  containerSymbolId?: string | null;
  overloadGroupId?: string | null;
  signatureHash?: string | null;
  stageMask?: string[];
  sourceKind?: ViewerV2SourceKind;
  typeRefId?: string | null;
  builtin?: boolean;
  guardExpr?: string | null;
  branchState?: ViewerV2BranchState;
  declContext?: {
    phase: "declaration" | "definition" | "unknown";
    scopePath?: string[];
  } | null;
};

export type ViewerV2Reference = {
  refId: string;
  symbolId: string;
  fileId: string;
  name: string;
  range: Range;
  refKind: ViewerV2ReferenceKind;
  accessMode: "read" | "write" | "call" | "definition" | "include" | "attribute";
  contextScopeId?: string | null;
  callsiteId?: string | null;
  resolvedSymbolId?: string | null;
  resolvedOverloadKey?: string | null;
  branchState?: ViewerV2BranchState;
};

export type ViewerV2BlockKind = "embedded-hlsl";

export type ViewerV2BlockMapEntry = {
  blockId: string;
  kind: ViewerV2BlockKind;
  hostStartLine: number;
  hostEndLine: number;
  contentStartLine: number;
  contentEndLine: number;
  startKeyword: string;
  endKeyword: string;
};

export type ViewerV2SourceMapEntry = {
  blockId: string;
  embeddedStartLine: number;
  hostStartLine: number;
};

export type ViewerV2LocalScope = {
  scopeId: string;
  fileId: string;
  parentScopeId?: string | null;
  startLine: number;
  endLine: number;
  kind: "file" | "function" | "struct" | "cbuffer" | "block";
};

export type ViewerV2TokenContext = {
  startLine: number;
  endLine: number;
  languageContext: "shaderlab" | "hlsl" | "embedded-hlsl";
  blockId?: string | null;
};

export type ViewerV2FilePayload = {
  schemaVersion: string;
  generatedAt: string;
  versionDir: string;
  fileId: string;
  fileKey: string;
  displayPath: string;
  language: ViewerV2FileLanguage;
  lineCount: number;
  source: string;
  blockMap: ViewerV2BlockMapEntry[];
  sourceMap: ViewerV2SourceMapEntry[];
  localScopes: ViewerV2LocalScope[];
  tokenContexts: ViewerV2TokenContext[];
  symbolIds: string[];
};

export type ViewerV2SymbolTable = {
  schemaVersion: string;
  generatedAt: string;
  versionDir: string;
  kind: "shader-viewer-symbol-table-v2";
  symbolCount: number;
  referenceCount: number;
  symbols: ViewerV2Symbol[];
  references: ViewerV2Reference[];
};

export type ViewerV2SymbolChunkEntry = {
  chunkKey: string;
  path: string;
  symbolCount: number;
  referenceCount: number;
  byteSize?: number;
};

export type ViewerV2SymbolsIndex = {
  schemaVersion: string;
  generatedAt: string;
  versionDir: string;
  buildVersion?: string;
  kind: "shader-viewer-symbol-index-v2";
  symbolCount: number;
  referenceCount: number;
  chunkTargetBytes?: number;
  chunks: ViewerV2SymbolChunkEntry[];
};

export type ViewerV2DomainKind = "macro" | "include" | "type" | "value";

export type ViewerV2ChunkEntry = {
  chunkKey: string;
  path: string;
  entryCount: number;
  byteSize?: number;
};

export type ViewerV2TypeTableIndex = {
  schemaVersion: "4.0";
  generatedAt: string;
  versionDir: string;
  buildVersion?: string;
  kind: "shader-viewer-type-table-index-v4";
  typeCount: number;
  chunkTargetBytes?: number;
  chunks: ViewerV2ChunkEntry[];
};

export type ViewerV2BindingTableIndex = {
  schemaVersion: "4.0";
  generatedAt: string;
  versionDir: string;
  buildVersion?: string;
  kind: "shader-viewer-binding-table-index-v4";
  bindingCount: number;
  chunkTargetBytes?: number;
  chunks: ViewerV2ChunkEntry[];
};

export type ViewerV2DomainIndex = {
  schemaVersion: "4.0";
  generatedAt: string;
  versionDir: string;
  buildVersion?: string;
  kind: "shader-viewer-domain-index-v4";
  domain: ViewerV2DomainKind;
  symbolCount: number;
  referenceCount: number;
  chunkTargetBytes?: number;
  chunks: ViewerV2ChunkEntry[];
};

export type ViewerV2TypeTableChunk = {
  schemaVersion: "4.0";
  generatedAt: string;
  versionDir: string;
  buildVersion?: string;
  kind: "shader-viewer-type-table-chunk-v4";
  chunkKey: string;
  typeCount: number;
  types: ViewerV2TypeRef[];
};

export type ViewerV2BindingTableChunk = {
  schemaVersion: "4.0";
  generatedAt: string;
  versionDir: string;
  buildVersion?: string;
  kind: "shader-viewer-binding-table-chunk-v4";
  chunkKey: string;
  bindingCount: number;
  bindings: ViewerV2Binding[];
};

export type ViewerV2DomainChunk = {
  schemaVersion: "4.0";
  generatedAt: string;
  versionDir: string;
  buildVersion?: string;
  kind: "shader-viewer-domain-chunk-v4";
  domain: ViewerV2DomainKind;
  chunkKey: string;
  symbolCount: number;
  referenceCount: number;
  symbols: ViewerV2Symbol[];
  references: ViewerV2Reference[];
};

export type ViewerV2SymbolsChunk = {
  schemaVersion: string;
  generatedAt: string;
  versionDir: string;
  buildVersion?: string;
  kind: "shader-viewer-symbol-chunk-v2";
  chunkKey: string;
  symbolCount: number;
  referenceCount: number;
  symbols: ViewerV2Symbol[];
  references: ViewerV2Reference[];
};

export type ViewerV2Manifest = {
  schemaVersion: "4.0";
  generatedAt: string;
  versionDir: string;
  kind: "shader-viewer-index-v2";
  buildVersion?: string;
  files: ViewerV2FileEntry[];
  includeGraph: Array<{
    sourceFileId?: string;
    fileId?: string;
    literal?: string;
    target: string;
    kind: "include" | "include_with_pragmas";
    languageContext: "hlsl" | "embedded-hlsl" | "shaderlab";
    range: Range;
  }>;
  languageCatalogPath: string;
  domainIndexPaths: Record<ViewerV2DomainKind, string>;
  typeTablePaths: string[];
  bindingTablePaths: string[];
  initialFileId?: string | null;
};

export type ViewerV2OutlineItem = {
  symbolId: string;
  kind: ViewerV2SymbolKind;
  name: string;
  range: Range;
};

export type ViewerV2Location = {
  fileId: string;
  range: Range;
  score?: number;
  reason?: string;
};

export type ViewerV2InteractiveAnalysisRoute = "precise" | "fast";

export type ViewerV2InteractiveFallbackReason = "cancelled" | "not-ready" | "error";

export type ViewerV2AnalysisContextOverlay = {
  hostContext?: Record<string, unknown> | null;
  extraReachableFileIds?: string[];
  extraMacros?: string[];
};

export type ViewerV2InteractiveMeta = {
  analysisRoute: ViewerV2InteractiveAnalysisRoute;
  isFallback: boolean;
  fallbackReason?: ViewerV2InteractiveFallbackReason;
};

export type ViewerV2CompletionKind =
  | "keyword"
  | "function"
  | "variable"
  | "field"
  | "type"
  | "module"
  | "property"
  | "snippet";

export type ViewerV2CompletionItemLabelDetails = {
  detail?: string;
  description?: string;
};

export type ViewerV2CompletionItem = {
  label: string;
  kind: ViewerV2CompletionKind;
  insertText?: string;
  detail?: string;
  labelDetails?: ViewerV2CompletionItemLabelDetails;
  documentation?: string;
  sortText?: string;
};

export type ViewerV2Hover = {
  range: Range;
  markdown: string[];
};

export type ViewerV2HoverResult = {
  hover: ViewerV2Hover | null;
  meta: ViewerV2InteractiveMeta;
};

export type ViewerV2SignatureHelp = {
  signatures: Array<{
    label: string;
    documentation?: string;
    parameters: Array<{ label: string; documentation?: string }>;
  }>;
  activeSignature: number;
  activeParameter: number;
};

export type ViewerV2CompletionsResult = {
  items: ViewerV2CompletionItem[];
  meta: ViewerV2InteractiveMeta;
};

export type ViewerV2SignatureHelpResult = {
  help: ViewerV2SignatureHelp | null;
  meta: ViewerV2InteractiveMeta;
};

export type ViewerV2LocationsResult = {
  locations: ViewerV2Location[];
  meta: ViewerV2InteractiveMeta;
};

export type ViewerV2DiagnosticSeverity = "error" | "warning" | "info" | "hint";

export type ViewerV2Diagnostic = {
  code: string;
  message: string;
  severity: ViewerV2DiagnosticSeverity;
  range: Range;
};

export type ViewerV2SemanticToken = {
  line: number;
  startCol: number;
  length: number;
  tokenType: string;
  tokenModifiers?: string[];
};

// A document's text at a model version.
export type ViewerV2DocumentSnapshot = {
  source: string;
  version: number;
};

// Inactive preprocessor ranges for one document version (1-based lines).
export type ViewerV2InactiveBranchRanges = {
  fileId: string;
  docVersion: number;
  ranges: Array<{ startLine: number; endLine: number }>;
};

export type ViewerV2SemanticTokens = {
  tokenTypes: string[];
  tokenModifiers: string[];
  tokens: ViewerV2SemanticToken[];
};
