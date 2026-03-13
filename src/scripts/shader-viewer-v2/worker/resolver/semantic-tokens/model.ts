import type { ViewerV2SemanticToken } from "../../../types";
import type { ParsedToken } from "../../types";

export const TOKEN_TYPES = [
  "namespace",
  "type",
  "struct",
  "function",
  "variable",
  "parameter",
  "property",
  "macro",
  "keyword",
  "string",
  "number",
] as const;

export const TOKEN_MODIFIERS = ["declaration", "readonly", "static", "defaultLibrary", "inactive"] as const;

export const PRECEDENCE: Record<string, number> = {
  declaration: 5,
  write: 4,
  read: 3,
  call: 2,
  member: 1,
};

export type SemanticTokenHint = ParsedToken["hint"];

export type WeightedToken = ViewerV2SemanticToken & {
  precedence: number;
};

export type ScannedToken = {
  name: string;
  lowered: string;
  line: number;
  startCol: number;
  endCol: number;
  length: number;
  hint: SemanticTokenHint;
  lineText: string;
  preprocessor: boolean;
  typePositionCandidate: boolean;
  memberAccessCandidate: boolean;
  callLike: boolean;
};
