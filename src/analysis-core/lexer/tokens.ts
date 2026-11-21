// Lexical tokens shared by the preprocessor and the parser.

export type TokenKind =
  | "identifier"
  | "number"
  | "string" // "..." (also used for <...> header names inside #include)
  | "char"
  | "punct"
  | "hash" // '#' at the start of a line (directive introducer)
  | "other" // stray character
  | "eof";

export type Token = {
  kind: TokenKind;
  text: string;
  fileId: string;
  start: number; // offset in the source file (0-based)
  end: number;
  atLineStart: boolean; // first token on its (logical) line
  leadingSpace: boolean; // whitespace or comment precedes the token
};

// Multi-character punctuators, longest first.
export const PUNCTUATORS = [
  "<<=", ">>=", "...",
  "->", "++", "--", "<<", ">>", "<=", ">=", "==", "!=", "&&", "||",
  "*=", "/=", "%=", "+=", "-=", "&=", "^=", "|=", "##", "::",
  "{", "}", "[", "]", "(", ")", ";", ":", ",", ".", "?", "~", "!",
  "+", "-", "*", "/", "%", "<", ">", "&", "^", "|", "=", "#",
];
