import type { DocumentIndex } from "../../types";
import { inferMemberExpressionFromLeftText, isLikelyTypePositionContext } from "../../router/context-heuristics";
import type { ScannedToken } from "./model";
import {
  IDENTIFIER_PATTERN,
  clampTokenRange,
  isConditionalPreprocessorLine,
  isLikelyFunctionCallToken,
  isPreprocessorLine,
} from "./utilities";

type ScannerInput = {
  doc: Pick<DocumentIndex, "tokens" | "lines">;
  lexicalSet: ReadonlySet<string>;
  isMaskedByLexicalContext: (line: number, col: number) => boolean;
};

type ScannerResult = {
  scannedTokens: ScannedToken[];
  preprocessorTokens: ScannedToken[];
};

function preprocessorTokenIdentity(line: number, startCol: number, length: number, name: string): string {
  return `${line}:${startCol}:${length}:${name}`;
}

function scannedTokenIdentity(line: number, startCol: number, length: number, name: string): string {
  return `${line}:${startCol}:${length}:${name}`;
}

function createScannedToken(params: {
  name: string;
  lowered: string;
  line: number;
  startCol: number;
  endCol: number;
  length: number;
  hint: ScannedToken["hint"];
  lineText: string;
  preprocessor: boolean;
  lines: string[];
}): ScannedToken {
  const leftText = params.lineText.slice(0, params.startCol - 1);
  const rightText = params.lineText.slice(params.startCol - 1);
  return {
    name: params.name,
    lowered: params.lowered,
    line: params.line,
    startCol: params.startCol,
    endCol: params.endCol,
    length: params.length,
    hint: params.hint,
    lineText: params.lineText,
    preprocessor: params.preprocessor,
    typePositionCandidate: !params.preprocessor && isLikelyTypePositionContext(leftText, rightText),
    memberAccessCandidate: !params.preprocessor && !!inferMemberExpressionFromLeftText(leftText),
    callLike: !params.preprocessor && isLikelyFunctionCallToken(
      params.lines,
      params.line,
      params.startCol,
      params.length,
      params.endCol,
    ),
  };
}

export function scanDocumentTokens(input: ScannerInput): ScannerResult {
  const { doc, lexicalSet, isMaskedByLexicalContext } = input;
  const scannedTokens: ScannedToken[] = [];
  const preprocessorTokens: ScannedToken[] = [];

  for (const token of doc.tokens) {
    const lineText = doc.lines[token.line - 1] || "";
    const lowered = token.name.toLowerCase();
    if (lexicalSet.has(lowered)) continue;
    if (isMaskedByLexicalContext(token.line, token.startCol)) continue;
    const clamped = clampTokenRange(
      lineText,
      token.startCol,
      Math.max(1, token.endCol - token.startCol),
    );
    if (!clamped) continue;
    const endCol = clamped.startCol + clamped.length;
    const preprocessor = isPreprocessorLine(lineText);
    const created = (preprocessor ? preprocessorTokens : scannedTokens);
    created.push(createScannedToken({
      name: token.name,
      lowered,
      line: token.line,
      startCol: clamped.startCol,
      endCol,
      length: clamped.length,
      hint: token.hint,
      lineText,
      preprocessor,
      lines: doc.lines,
    }));
  }

  const existingScannedTokens = new Set<string>(
    scannedTokens.map((token) => scannedTokenIdentity(token.line, token.startCol, token.length, token.name)),
  );
  // The parsed token list can miss some ordinary code identifiers (for example
  // certain global-scope type-position uses). Keep one lexical fallback scan so
  // later semantic stages still get a chance to classify them through
  // primary-target/binding/type resolution instead of dropping the token
  // entirely.
  for (let lineNo = 1; lineNo <= doc.lines.length; lineNo += 1) {
    const lineText = doc.lines[lineNo - 1] || "";
    if (isPreprocessorLine(lineText)) continue;
    IDENTIFIER_PATTERN.lastIndex = 0;
    let match: RegExpExecArray | null = null;
    while ((match = IDENTIFIER_PATTERN.exec(lineText)) !== null) {
      const name = match[0];
      const lowered = name.toLowerCase();
      if (lexicalSet.has(lowered)) continue;
      const startCol = match.index + 1;
      if (isMaskedByLexicalContext(lineNo, startCol)) continue;
      const length = name.length;
      const tokenId = scannedTokenIdentity(lineNo, startCol, length, name);
      if (existingScannedTokens.has(tokenId)) continue;
      existingScannedTokens.add(tokenId);
      const endCol = startCol + length;
      scannedTokens.push(createScannedToken({
        name,
        lowered,
        line: lineNo,
        startCol,
        endCol,
        length,
        hint: "value",
        lineText,
        preprocessor: false,
        lines: doc.lines,
      }));
    }
  }

  const existingPreprocessorTokens = new Set<string>(
    preprocessorTokens.map((token) => preprocessorTokenIdentity(token.line, token.startCol, token.length, token.name)),
  );
  // Some parser branches (for example struct/cbuffer block extraction) skip
  // raw token emission for `#ifdef` lines; keep a fallback scan for those lines.
  for (let lineNo = 1; lineNo <= doc.lines.length; lineNo += 1) {
    const lineText = doc.lines[lineNo - 1] || "";
    if (!isConditionalPreprocessorLine(lineText)) continue;
    IDENTIFIER_PATTERN.lastIndex = 0;
    let match: RegExpExecArray | null = null;
    while ((match = IDENTIFIER_PATTERN.exec(lineText)) !== null) {
      const name = match[0];
      const lowered = name.toLowerCase();
      if (lexicalSet.has(lowered)) continue;
      const startCol = match.index + 1;
      if (isMaskedByLexicalContext(lineNo, startCol)) continue;
      const length = name.length;
      const tokenId = preprocessorTokenIdentity(lineNo, startCol, length, name);
      if (existingPreprocessorTokens.has(tokenId)) continue;
      existingPreprocessorTokens.add(tokenId);
      preprocessorTokens.push(createScannedToken({
        name,
        lowered,
        line: lineNo,
        startCol,
        endCol: startCol + length,
        length,
        hint: "macro",
        lineText,
        preprocessor: true,
        lines: doc.lines,
      }));
    }
  }

  return { scannedTokens, preprocessorTokens };
}
