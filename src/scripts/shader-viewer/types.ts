export type Position = {
  line: number;
  col: number;
};

export type Range = {
  start: Position;
  end: Position;
};

export type ViewerFileEntry = {
  fileId: string;
  fileKey: string;
  routePath: string;
  language: "hlsl" | "shaderlab";
  lineCount: number;
  symbolCount: number;
  outlineCount: number;
  includesCount: number;
};

export type ViewerSymbolChunkEntry = {
  chunkKey: string;
  path: string;
  symbolCount: number;
  referenceCount: number;
};

export type EmbeddedBlock = {
  blockId: string;
  fileId: string;
  languageContext: "embedded-hlsl";
  hostRange: Range;
  lineMap: {
    embeddedStartLine: number;
    hostStartLine: number;
  };
  contentStartLine: number;
  contentEndLine: number;
  startKeyword: string;
  endKeyword: string;
};

export type IncludeEdge = {
  sourceFileId?: string;
  fileId?: string;
  literal: string;
  target: string;
  kind: "include" | "include_with_pragmas";
  languageContext: "hlsl" | "embedded-hlsl" | "shaderlab";
  range: Range;
};

export type ViewerManifest = {
  schemaVersion: string;
  generatedAt: string;
  versionDir: string;
  kind: "shader-viewer-index";
  files: ViewerFileEntry[];
  symbolChunks: ViewerSymbolChunkEntry[];
  symbolIndexPath?: string;
  embeddedBlocks: EmbeddedBlock[];
  includeGraph: IncludeEdge[];
  builtinDocs: {
    semantics: Record<string, string>;
    intrinsics: Record<string, string>;
  };
};

export type ViewerSymbolsIndex = {
  schemaVersion: string;
  generatedAt: string;
  versionDir: string;
  buildVersion?: string;
  kind: "shader-viewer-symbol-index";
  chunks: ViewerSymbolChunkEntry[];
};

export type ViewerSymbolKind =
  | "include"
  | "function"
  | "struct"
  | "macro"
  | "cbuffer"
  | "pass"
  | "subshader"
  | "properties"
  | "semantic"
  | "intrinsic";

export type ViewerSymbol = {
  symbolId: string;
  kind: ViewerSymbolKind;
  name: string;
  fileId: string;
  languageContext: "hlsl" | "shaderlab" | "embedded-hlsl";
  blockId?: string | null;
  range: Range;
  signature?: string;
  returnType?: string;
  params?: string;
  detail?: string;
  hover?: string;
  builtin?: boolean;
  legacyAnchor?: string;
};

export type ViewerReference = {
  refId: string;
  symbolId: string;
  name: string;
  fileId: string;
  languageContext: "hlsl" | "shaderlab" | "embedded-hlsl";
  range: Range;
  isDefinition: boolean;
};

export type ViewerSymbolsChunk = {
  schemaVersion: string;
  versionDir: string;
  chunkKey: string;
  symbols: ViewerSymbol[];
  references: ViewerReference[];
};

export type ViewerOutlineItem = {
  symbolId: string;
  kind: ViewerSymbolKind;
  name: string;
  languageContext: "hlsl" | "shaderlab" | "embedded-hlsl";
  range: Range;
};

export type ViewerLegacyAnchor = {
  anchor: string;
  symbolId: string;
};

export type ViewerFilePayload = {
  schemaVersion: string;
  versionDir: string;
  fileId: string;
  fileKey: string;
  routePath: string;
  language: "hlsl" | "shaderlab";
  lineCount: number;
  source: string;
  includes: IncludeEdge[];
  embeddedBlocks: EmbeddedBlock[];
  outline: ViewerOutlineItem[];
  symbolIds: string[];
  legacyAnchors: ViewerLegacyAnchor[];
};
