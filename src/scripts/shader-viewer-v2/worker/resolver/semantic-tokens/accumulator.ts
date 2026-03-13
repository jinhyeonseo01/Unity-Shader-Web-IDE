import type { ViewerV2SemanticToken } from "../../../types";
import type { WeightedToken } from "./model";

function rangeKey(line: number, startCol: number): string {
  return `${line}:${startCol}`;
}

export class WeightedTokenAccumulator {
  private readonly tokensByStart = new Map<string, WeightedToken>();

  add(token: WeightedToken): void {
    const key = rangeKey(token.line, token.startCol);
    const existing = this.tokensByStart.get(key);
    if (!existing) {
      this.tokensByStart.set(key, token);
      return;
    }
    if (token.precedence > existing.precedence) {
      this.tokensByStart.set(key, token);
      return;
    }
    if (token.precedence === existing.precedence && token.length > existing.length) {
      this.tokensByStart.set(key, token);
    }
  }

  size(): number {
    return this.tokensByStart.size;
  }

  toSortedTokens(): ViewerV2SemanticToken[] {
    return [...this.tokensByStart.values()]
      .sort((a, b) => {
        if (a.line !== b.line) return a.line - b.line;
        if (a.startCol !== b.startCol) return a.startCol - b.startCol;
        if (a.length !== b.length) return a.length - b.length;
        return a.tokenType.localeCompare(b.tokenType);
      })
      .map(({ precedence, ...token }) => token);
  }
}
