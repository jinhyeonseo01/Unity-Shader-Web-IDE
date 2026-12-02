export type Position = {
  line: number;
  col: number;
};

export type Range = {
  start: Position;
  end: Position;
};

export type ViewerFileLanguage = "hlsl" | "shaderlab";

export type ViewerFileEntry = {
  fileId: string;
  fileKey: string;
  displayPath: string;
  language: ViewerFileLanguage;
  lineCount: number;
  symbolCount: number;
  outlineCount: number;
  includesCount: number;
  filePath: string;
};

export type ViewerSymbolKind =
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

export type ViewerReferenceKind = "definition" | "read" | "write" | "call" | "include" | "attribute";

export type ViewerSourceKind = "user" | "builtin" | "generated";

export type ViewerBranchState = "active" | "inactive" | "unknown";

export type ViewerSymbol = {
  symbolId: string;
  symbolKey?: string;
  fileId: string;
  kind: ViewerSymbolKind;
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
  sourceKind?: ViewerSourceKind;
  typeRefId?: string | null;
  builtin?: boolean;
  guardExpr?: string | null;
  branchState?: ViewerBranchState;
  declContext?: {
    phase: "declaration" | "definition" | "unknown";
    scopePath?: string[];
  } | null;
};

export type ViewerReference = {
  refId: string;
  symbolId: string;
  fileId: string;
  name: string;
  range: Range;
  refKind: ViewerReferenceKind;
  accessMode: "read" | "write" | "call" | "definition" | "include" | "attribute";
  contextScopeId?: string | null;
  callsiteId?: string | null;
  resolvedSymbolId?: string | null;
  resolvedOverloadKey?: string | null;
  branchState?: ViewerBranchState;
};

export type ViewerBlockKind = "embedded-hlsl";

export type ViewerBlockMapEntry = {
  blockId: string;
  kind: ViewerBlockKind;
  hostStartLine: number;
  hostEndLine: number;
  contentStartLine: number;
  contentEndLine: number;
  startKeyword: string;
  endKeyword: string;
};

export type ViewerSourceMapEntry = {
  blockId: string;
  embeddedStartLine: number;
  hostStartLine: number;
};

export type ViewerLocalScope = {
  scopeId: string;
  fileId: string;
  parentScopeId?: string | null;
  startLine: number;
  endLine: number;
  kind: "file" | "function" | "struct" | "cbuffer" | "block";
};

export type ViewerTokenContext = {
  startLine: number;
  endLine: number;
  languageContext: "shaderlab" | "hlsl" | "embedded-hlsl";
  blockId?: string | null;
};

export type ViewerFilePayload = {
  schemaVersion: string;
  generatedAt: string;
  versionDir: string;
  fileId: string;
  fileKey: string;
  displayPath: string;
  language: ViewerFileLanguage;
  lineCount: number;
  source: string;
  blockMap: ViewerBlockMapEntry[];
  sourceMap: ViewerSourceMapEntry[];
  localScopes: ViewerLocalScope[];
  tokenContexts: ViewerTokenContext[];
  symbolIds: string[];
};

export type ViewerDomainKind = "macro" | "include" | "type" | "value";

export type ViewerManifest = {
  schemaVersion: "4.0";
  generatedAt: string;
  versionDir: string;
  kind: "shader-ide-index";
  buildVersion?: string;
  files: ViewerFileEntry[];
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
  domainIndexPaths: Record<ViewerDomainKind, string>;
  typeTablePaths: string[];
  bindingTablePaths: string[];
  initialFileId?: string | null;
};

export type ViewerOutlineItem = {
  symbolId: string;
  kind: ViewerSymbolKind;
  name: string;
  range: Range;
};

export type ViewerLocation = {
  fileId: string;
  range: Range;
  score?: number;
  reason?: string;
};

export type ViewerAnalysisContextOverlay = {
  hostContext?: Record<string, unknown> | null;
  extraReachableFileIds?: string[];
  extraMacros?: string[];
};

// A document's text at a model version.
export type ViewerDocumentSnapshot = {
  source: string;
  version: number;
};
