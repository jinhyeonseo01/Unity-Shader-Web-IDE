import { parseHlslWithFallback, type ParseHlslResult } from "../hlsl-parser";

export type HlslParserBackendId = "fallback-regex" | "external-grammar";

export type HlslParserBackendParseOptions = {
  fileId: string;
  source: string;
  lineOffset?: number;
  lineLimit?: { start: number; end: number } | null;
};

export type HlslParserBackend = {
  id: HlslParserBackendId;
  parse: (options: HlslParserBackendParseOptions) => ParseHlslResult;
};

const fallbackRegexBackend: HlslParserBackend = {
  id: "fallback-regex",
  parse: (options) => parseHlslWithFallback(options),
};

function resolveExternalGrammarBackend(): HlslParserBackend | null {
  // Placeholder: external grammar parser is not wired yet.
  // Keep dedicated backend hook so adapter call-site stays stable during migration.
  return null;
}

export function resolveHlslParserBackend(preferred?: HlslParserBackendId | null): HlslParserBackend {
  if (preferred === "external-grammar") {
    const external = resolveExternalGrammarBackend();
    if (external) return external;
  }
  return fallbackRegexBackend;
}
