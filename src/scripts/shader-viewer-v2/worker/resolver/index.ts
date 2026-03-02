import { IndexStore } from "../index-store";
import { routeQueryContext, type QueryContext } from "../router/context-router";
import { resolveCompletions } from "./completion-resolver";
import { resolveDefinitions } from "./definition-resolver";
import { resolveHover } from "./hover-resolver";
import { resolveReferences } from "./reference-resolver";
import { resolveSemanticTokens } from "./semantic-token-resolver";
import { resolveSignatureHelp } from "./signature-resolver";

export type ResolverQuery = {
  fileId: string;
  position: { line: number; col: number };
};

export function resolveByContext(store: IndexStore, query: ResolverQuery): QueryContext | null {
  const doc = store.getDocument(query.fileId);
  if (!doc) return null;
  return routeQueryContext(doc, query.position);
}

export const ResolverApi = {
  resolveByContext,
  resolveCompletions,
  resolveDefinitions,
  resolveHover,
  resolveReferences,
  resolveSignatureHelp,
  resolveSemanticTokens,
};
