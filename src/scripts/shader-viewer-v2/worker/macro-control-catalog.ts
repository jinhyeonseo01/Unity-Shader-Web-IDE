import {
  HIGHLIGHT_INCLUDE_WITH_PRAGMAS_HELPERS,
  normalizeMacroTokenList,
} from "../highlight-macro-controls";
import { normalizeIncludeLiteral } from "./include-graph-utils";
import { IndexStore } from "./index-store";

type SourceDoc = NonNullable<ReturnType<IndexStore["getDocument"]>>;

const INCLUDE_GUARD_MACRO_REGEX = /(?:^|_)INCLUDED$/;

function stripLineComment(line: string): string {
  const index = line.indexOf("//");
  return index >= 0 ? line.slice(0, index) : line;
}

function extractShaderContextMacros(source: string): string[] {
  const names = new Set<string>();
  const lines = String(source || "").replace(/\r\n/g, "\n").split("\n");
  for (const rawLine of lines) {
    const line = stripLineComment(rawLine);

    const pragmaMatch = /^\s*#\s*pragma\s+(multi_compile(?:_[A-Za-z0-9]+)*|shader_feature(?:_[A-Za-z0-9]+)*)\s+(.+)$/.exec(line);
    if (pragmaMatch) {
      const body = String(pragmaMatch[2] || "");
      const tokenMatches = body.match(/\b[A-Za-z_][A-Za-z0-9_]*\b/g) || [];
      for (const token of tokenMatches) {
        if (token === "_" || token === "__") continue;
        names.add(token);
      }
    }

    const defineMatch = /^\s*#\s*define\s+([A-Za-z_][A-Za-z0-9_]*)\b/.exec(line);
    if (defineMatch?.[1]) {
      names.add(defineMatch[1]);
    }
  }

  return normalizeMacroTokenList(names);
}

function normalizeHelperCandidate(value: string | undefined): string {
  return normalizeIncludeLiteral(value).toLowerCase();
}

function isLikelyIncludeGuardMacro(name: string): boolean {
  return INCLUDE_GUARD_MACRO_REGEX.test(String(name || "").trim());
}

function matchesHelperDescriptor(
  matcherValues: readonly string[],
  candidates: readonly string[],
): boolean {
  return matcherValues.some((matcher) => {
    const normalizedMatcher = normalizeHelperCandidate(matcher);
    if (!normalizedMatcher) return false;
    return candidates.some((candidate) => candidate.endsWith(normalizedMatcher));
  });
}

function extractHelperDefinedMacros(store: IndexStore, targetFileId: string | null | undefined): string[] {
  const fileId = String(targetFileId || "").trim();
  if (!fileId) return [];
  const names = new Set<string>();
  for (const symbol of store.getDomainSymbolsByFileId("macro", fileId)) {
    const name = String(symbol.name || "").trim();
    if (!name || isLikelyIncludeGuardMacro(name)) continue;
    names.add(name);
  }
  return normalizeMacroTokenList(names);
}

function extractIncludeWithPragmasMacros(store: IndexStore, sourceDoc: SourceDoc): string[] {
  const names = new Set<string>();
  for (const directive of sourceDoc.preprocess.includeDirectives || []) {
    if (directive.kind !== "include_with_pragmas" || directive.active === false) continue;
    const candidates = [
      normalizeHelperCandidate(directive.literal),
      normalizeHelperCandidate(directive.targetFileId || undefined),
    ].filter((value) => value.length > 0);
    if (candidates.length === 0) continue;

    for (const name of extractHelperDefinedMacros(store, directive.targetFileId)) {
      names.add(name);
    }

    for (const helper of HIGHLIGHT_INCLUDE_WITH_PRAGMAS_HELPERS) {
      if (!matchesHelperDescriptor(helper.matchers, candidates)) continue;
      for (const name of helper.macroNames) {
        names.add(name);
      }
    }
  }
  return normalizeMacroTokenList(names);
}

export function buildMacroControlCatalog(store: IndexStore, fileId: string): {
  contextMacros: string[];
  sourceFileIds: string[];
} {
  const doc = store.getDocument(fileId);
  if (!doc) {
    return {
      contextMacros: [],
      sourceFileIds: [],
    };
  }

  const sourceDocs = doc.language === "shaderlab"
    ? [doc]
    : store.getOpenDependentFileIds(fileId)
      .map((candidateId) => store.getDocument(candidateId))
      .filter((candidate): candidate is NonNullable<typeof candidate> => !!candidate && candidate.language === "shaderlab");

  const sourceFileIds = [...new Set(sourceDocs.map((sourceDoc) => sourceDoc.fileId))]
    .sort((left, right) => left.localeCompare(right, "en", { sensitivity: "base" }));
  const contextMacros = new Set<string>();
  for (const sourceDoc of sourceDocs) {
    for (const name of extractShaderContextMacros(sourceDoc.source)) {
      contextMacros.add(name);
    }
    for (const name of extractIncludeWithPragmasMacros(store, sourceDoc)) {
      contextMacros.add(name);
    }
  }

  return {
    contextMacros: normalizeMacroTokenList(contextMacros),
    sourceFileIds,
  };
}
