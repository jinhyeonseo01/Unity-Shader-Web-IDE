export type ReferenceGraphFileLanguage = "hlsl" | "shaderlab";

export type ReferenceGraphFileEntry = {
  fileId: string;
  fileKey: string;
  displayPath: string;
  language: ReferenceGraphFileLanguage;
  // A file of the user's workspace (`virtual:Assets/...`), laid over the package graph.
  workspace?: boolean;
};

// Keep include range payload explicit so layout/sector inference can reuse manifest only.
export type ReferenceGraphRangePoint = {
  line: number;
  col: number;
};

export type ReferenceGraphRange = {
  start: ReferenceGraphRangePoint;
  end: ReferenceGraphRangePoint;
};

export type ReferenceGraphIncludeEdge = {
  sourceFileId?: string;
  fileId?: string;
  target: string;
  // Include kind/context/range are optional for backward-compatible manifest reads.
  kind?: "include" | "include_with_pragmas";
  languageContext?: "hlsl" | "embedded-hlsl" | "shaderlab";
  range?: ReferenceGraphRange;
};

// Per-shader pass ranges are used as deterministic sector seeds for .shader roots.
export type ReferenceGraphShaderPassRange = {
  name: string;
  startLine: number;
  endLine: number;
};

export type ReferenceGraphManifest = {
  files: ReferenceGraphFileEntry[];
  includeGraph: ReferenceGraphIncludeEdge[];
  // Optional for old generated data; runtime has include-line fallback inference.
  shaderPassRanges?: Record<string, ReferenceGraphShaderPassRange[]>;
};
