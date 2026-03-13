import type { DocumentIndex } from "../../types";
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
    const created = (isPreprocessorLine(lineText) ? preprocessorTokens : scannedTokens);
    created.push({
      name: token.name,
      lowered,
      line: token.line,
      startCol: clamped.startCol,
      endCol,
      length: clamped.length,
      hint: token.hint,
      lineText,
      callLike: isLikelyFunctionCallToken(
        doc.lines,
        token.line,
        clamped.startCol,
        clamped.length,
        endCol,
      ),
    });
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
      scannedTokens.push({
        name,
        lowered,
        line: lineNo,
        startCol,
        endCol,
        length,
        hint: "value",
        lineText,
        callLike: isLikelyFunctionCallToken(
          doc.lines,
          lineNo,
          startCol,
          length,
          endCol,
        ),
      });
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
      preprocessorTokens.push({
        name,
        lowered,
        line: lineNo,
        startCol,
        endCol: startCol + length,
        length,
        hint: "macro",
        lineText,
        callLike: false,
      });
    }
  }

  return { scannedTokens, preprocessorTokens };
}
