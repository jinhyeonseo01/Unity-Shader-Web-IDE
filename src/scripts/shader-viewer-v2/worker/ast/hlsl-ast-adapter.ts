import { parseHlslWithFallback, type ParseHlslResult } from "../hlsl-parser";
import type { AstSnapshot } from "../types";

function hashString(input: string): string {
  let hash = 2166136261;
  for (let i = 0; i < input.length; i += 1) {
    hash ^= input.charCodeAt(i);
    hash += (hash << 1) + (hash << 4) + (hash << 7) + (hash << 8) + (hash << 24);
  }
  return `h${(hash >>> 0).toString(16)}`;
}

export type HlslAstParseOptions = {
  fileId: string;
  source: string;
  version: number;
  lineOffset?: number;
  lineLimit?: { start: number; end: number } | null;
  previousAst?: AstSnapshot | null;
};

export type HlslAstParseResult = ParseHlslResult & {
  ast: AstSnapshot;
};

// Adapter boundary for future external grammar (tree-sitter) integration.
// Current runtime keeps regex fallback parser but returns stable AST snapshot metadata.
export function parseHlslWithAstAdapter(options: HlslAstParseOptions): HlslAstParseResult {
  const source = options.source.replace(/\r\n/g, "\n");
  const parsed = parseHlslWithFallback({
    fileId: options.fileId,
    source,
    lineOffset: options.lineOffset || 0,
    lineLimit: options.lineLimit || null,
  });
  const ast: AstSnapshot = {
    parser: "fallback-regex",
    sourceHash: hashString(source),
    lineCount: source.split("\n").length,
    version: options.version,
  };
  return {
    ...parsed,
    ast,
  };
}
