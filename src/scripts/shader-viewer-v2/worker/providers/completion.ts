import type { ViewerV2CompletionItem } from "../../types";
import { getWordAtPosition } from "./shared";
import { IndexStore } from "../index-store";
import { inferBaseIdentifierType, normalizeTypeName } from "../semantic/type-inference";

function toCompletion(label: string, kind: ViewerV2CompletionItem["kind"], detail?: string): ViewerV2CompletionItem {
  return {
    label,
    kind,
    detail,
    sortText: `${kind}:${label.toLowerCase()}`,
  };
}

function dedupe(items: ViewerV2CompletionItem[]): ViewerV2CompletionItem[] {
  const seen = new Set<string>();
  const out: ViewerV2CompletionItem[] = [];
  for (const item of items) {
    const key = `${item.kind}:${item.label}`;
    if (seen.has(key)) continue;
    seen.add(key);
    out.push(item);
  }
  return out;
}

export function provideCompletions(
  store: IndexStore,
  fileId: string,
  position: { line: number; col: number },
): ViewerV2CompletionItem[] {
  const doc = store.getDocument(fileId);
  if (!doc) return [];
  const config = store.getConfig();
  const line = doc.lines[position.line - 1] || "";
  const left = line.slice(0, Math.max(0, position.col - 1));
  const items: ViewerV2CompletionItem[] = [];

  const inPragma = /^\s*#\s*pragma\b/i.test(left);
  const inAttribute = /\[[^[\]]*$/.test(left);
  const afterSemantic = /:\s*[A-Za-z0-9_]*$/.test(left);

  if (inPragma) {
    for (const keyword of config.catalog.keywords.pragmaDirectives) {
      items.push(toCompletion(keyword, "keyword", "#pragma directive"));
    }
    return dedupe(items);
  }

  if (inAttribute) {
    for (const attribute of config.catalog.keywords.hlsl.attributes) {
      items.push(toCompletion(attribute, "keyword", "HLSL attribute"));
    }
    for (const attribute of config.catalog.keywords.shaderlab.propertyAttributes) {
      items.push(toCompletion(attribute, "property", "ShaderLab property attribute"));
    }
    return dedupe(items);
  }

  if (afterSemantic) {
    for (const semantic of config.catalog.keywords.semantics) {
      items.push(toCompletion(semantic, "keyword", "semantic"));
    }
    return dedupe(items);
  }

  const memberMatch = /([A-Za-z_][A-Za-z0-9_]*)\.\s*[A-Za-z0-9_]*$/.exec(left);
  if (memberMatch) {
    const baseType = normalizeTypeName(inferBaseIdentifierType(memberMatch[1], doc.symbols, position.line));
    if (baseType) {
      const members = store
        .getProjectSymbolsByName(baseType)
        .filter((symbol) => symbol.kind === "struct")
        .flatMap((symbol) => {
          const container = symbol.symbolId;
          return store
            .getOpenDocuments()
            .flatMap((openDoc) => openDoc.symbols)
            .filter((member) => member.kind === "field" && member.containerSymbolId === container);
        });
      for (const member of members) {
        items.push(toCompletion(member.name, "field", member.detail));
      }
      return dedupe(items);
    }
  }

  for (const keyword of config.catalog.keywords.hlsl.core) {
    items.push(toCompletion(keyword, "keyword", "HLSL keyword"));
  }
  for (const keyword of config.catalog.keywords.hlsl.qualifiers) {
    items.push(toCompletion(keyword, "keyword", "HLSL qualifier"));
  }
  for (const keyword of config.catalog.keywords.hlsl.types) {
    items.push(toCompletion(keyword, "type", "HLSL type"));
  }
  for (const keyword of config.catalog.keywords.shaderlab.commands) {
    items.push(toCompletion(keyword, "keyword", "ShaderLab command"));
  }
  for (const keyword of config.catalog.keywords.hlsl.attributes) {
    items.push(toCompletion(keyword, "keyword", "HLSL attribute"));
  }
  for (const keyword of ["in", "out", "inout", "uniform", "fastopt", "unroll"]) {
    items.push(toCompletion(keyword, "keyword", "priority keyword"));
  }

  for (const symbol of doc.symbols) {
    const kind = symbol.kind === "function"
      ? "function"
      : symbol.kind === "field"
        ? "field"
        : symbol.kind === "struct" || symbol.kind === "type-alias"
          ? "type"
          : "variable";
    items.push(toCompletion(symbol.name, kind, symbol.detail));
  }

  const activeWord = getWordAtPosition(doc, position.line, position.col)?.word || "";
  const projectNames = activeWord ? store.getProjectSymbolsByName(activeWord) : [];
  for (const symbol of projectNames) {
    items.push(toCompletion(symbol.name, symbol.kind === "function" ? "function" : "variable", "project symbol"));
  }

  return dedupe(items).slice(0, 250);
}

