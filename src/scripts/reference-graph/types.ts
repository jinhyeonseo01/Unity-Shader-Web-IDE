export type ReferenceGraphFileLanguage = "hlsl" | "shaderlab";

export type ReferenceGraphFileEntry = {
  fileId: string;
  fileKey: string;
  routePath: string;
  language: ReferenceGraphFileLanguage;
};

export type ReferenceGraphIncludeEdge = {
  sourceFileId?: string;
  fileId?: string;
  target: string;
};

export type ReferenceGraphManifest = {
  files: ReferenceGraphFileEntry[];
  includeGraph: ReferenceGraphIncludeEdge[];
};
