import type { Range, ViewerV2LocalScope, ViewerV2Reference, ViewerV2Symbol } from "../../types";

export type TypeRefKind =
  | "primitive"
  | "vector"
  | "matrix"
  | "struct"
  | "array"
  | "alias"
  | "functionReturn"
  | "unknown";

export type TypeRef = {
  typeRefId: string;
  kind: TypeRefKind;
  name: string;
  elementTypeId?: string | null;
  rows?: number | null;
  cols?: number | null;
  arraySize?: number | null;
  targetTypeId?: string | null;
  qualifiedKey?: string;
  sourceFileId?: string | null;
  sourceScopeId?: string | null;
};

export type BindingDeclKind =
  | "local"
  | "param"
  | "global"
  | "field"
  | "function"
  | "macro"
  | "include"
  | "type";

export type BindingEntry = {
  bindingId: string;
  fileId: string;
  name: string;
  scopeId: string;
  declKind: BindingDeclKind;
  typeRefId: string;
  declRange: Range;
  symbolId?: string | null;
  containerBindingId?: string | null;
};

export type StructFieldEntry = {
  fieldId: string;
  name: string;
  typeRefId: string;
  range: Range;
  symbolId?: string | null;
};

export type StructTypeEntry = {
  typeRefId: string;
  name: string;
  fileId: string;
  scopeId: string;
  symbolId?: string | null;
  fields: StructFieldEntry[];
};

export type ScopeNode = {
  scopeId: string;
  fileId: string;
  parentScopeId?: string | null;
  kind: ViewerV2LocalScope["kind"];
  range: Range;
  children: string[];
};

export type SemanticUseKind = "read" | "write" | "call" | "member" | "include" | "directive" | "definition";

export type SemanticUseEntry = {
  useId: string;
  fileId: string;
  useKind: SemanticUseKind;
  targetId?: string | null;
  range: Range;
  contextScopeId?: string | null;
};

export type SemanticIrDocument = {
  fileId: string;
  scopes: ScopeNode[];
  scopeById: Map<string, ScopeNode>;
  typeRefs: TypeRef[];
  typeRefById: Map<string, TypeRef>;
  typeRefByName: Map<string, string[]>;
  bindings: BindingEntry[];
  bindingsByScopeId: Map<string, BindingEntry[]>;
  bindingsByName: Map<string, BindingEntry[]>;
  structs: StructTypeEntry[];
  structByTypeRefId: Map<string, StructTypeEntry[]>;
  structByName: Map<string, StructTypeEntry[]>;
  uses: SemanticUseEntry[];
};

export type SemanticIrBuildInput = {
  fileId: string;
  symbols: ViewerV2Symbol[];
  references: ViewerV2Reference[];
  localScopes: ViewerV2LocalScope[];
  fallbackTypes?: string[];
};

export type MemberResolveReason =
  | "ok"
  | "unknown-base"
  | "inactive-branch"
  | "unknown-member"
  | "not-struct"
  | "cyclic-alias"
  | "include-unresolved";

export type MemberResolveResult = {
  ok: boolean;
  reason: MemberResolveReason;
  typeRefId?: string | null;
  structTypeRefId?: string | null;
};
