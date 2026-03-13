import type { ViewerV2Symbol } from "../../../types";
import type { ScannedToken, SemanticTokenHint } from "./model";
import {
  isConditionalPreprocessorLine,
  isLikelyPreprocessorMacroIdentifier,
  symbolTokenType,
  tokenTypeFromBindingDeclKind,
} from "./utilities";

export function classifyDeclarationSymbol(symbol: ViewerV2Symbol): string | null {
  return symbolTokenType(symbol);
}

export function classifySemanticUseTarget(symbol: ViewerV2Symbol): string | null {
  return symbolTokenType(symbol);
}

export function classifyResolvedTypeTarget(symbol: ViewerV2Symbol | null): "struct" | "type" | null {
  if (!symbol) return null;
  if (symbol.kind === "struct") return "struct";
  if (symbol.kind === "type-alias" || symbol.kind === "cbuffer") return "type";
  return null;
}

export function shouldAttemptResolvedTypeClassification(params: {
  typePositionCandidate: boolean;
  contextKind?: string | null;
  hint: SemanticTokenHint;
  lowered: string;
  knownTypeNames: ReadonlySet<string>;
}): boolean {
  return params.typePositionCandidate
    || params.contextKind === "TypePos"
    || params.hint === "type"
    || params.knownTypeNames.has(params.lowered);
}

export function classifyFallbackTypeToken(
  lowered: string,
  knownStructTypeNames: ReadonlySet<string>,
  knownAliasLikeTypeNames: ReadonlySet<string>,
): "struct" | "type" | null {
  if (knownStructTypeNames.has(lowered)) return "struct";
  if (knownAliasLikeTypeNames.has(lowered)) return "type";
  return null;
}

export function classifyDirectiveMacroToken(
  token: Pick<ScannedToken, "lowered" | "name" | "lineText">,
  knownMacroNames: ReadonlySet<string>,
): "macro" | null {
  if (!isConditionalPreprocessorLine(token.lineText)) return null;
  if (
    token.lowered === "if"
    || token.lowered === "elif"
    || token.lowered === "ifdef"
    || token.lowered === "ifndef"
    || token.lowered === "defined"
  ) {
    return null;
  }
  if (!knownMacroNames.has(token.lowered) && !isLikelyPreprocessorMacroIdentifier(token.name)) {
    return null;
  }
  return "macro";
}

export function classifyBindingFallbackToken(declKind: string | null | undefined): string | null {
  return tokenTypeFromBindingDeclKind(declKind);
}
