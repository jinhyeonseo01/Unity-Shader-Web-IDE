import { rewriteMarkdownHref } from "../lib/doc-routes-core.mjs";
import { toCanonicalDocRelativePath } from "../lib/doc-source-path.mjs";

function getNormalizedFilePath(file) {
  const historyPath = Array.isArray(file?.history) && file.history.length > 0
    ? file.history[0]
    : "";
  return String(file?.path || historyPath || "").replace(/\\/g, "/");
}

function getPublicDocRelativePath(file) {
  const normalizedPath = getNormalizedFilePath(file);
  const localizedMatch = normalizedPath.match(/\/book\/i18n\/[^/]+\/(.+)$/);
  if (localizedMatch?.[1]) {
    return toCanonicalDocRelativePath(localizedMatch[1]);
  }

  const baseMatch = normalizedPath.match(/\/book\/(.+)$/);
  if (baseMatch?.[1]) {
    return toCanonicalDocRelativePath(baseMatch[1]);
  }

  return "";
}

function isPublicDocFile(file) {
  return !!getPublicDocRelativePath(file);
}

function transformNodes(nodes, state) {
  if (!Array.isArray(nodes)) {
    return nodes;
  }

  const nextNodes = [];
  for (const node of nodes) {
    if (!node || typeof node !== "object") {
      nextNodes.push(node);
      continue;
    }

    if (node.type === "heading" && node.depth === 1 && !state.removedPrimaryHeading) {
      state.removedPrimaryHeading = true;
      continue;
    }

    if (node.type === "heading" && node.depth === 1) {
      node.depth = 2;
    }

    if (node.type === "link" && typeof node.url === "string") {
      node.url = rewriteMarkdownHref(node.url, state.currentDocRelativePath);
    }

    if (Array.isArray(node.children)) {
      node.children = transformNodes(node.children, state);
    }

    nextNodes.push(node);
  }

  return nextNodes;
}

export default function remarkDocsContent() {
  return (tree, file) => {
    if (!isPublicDocFile(file) || !Array.isArray(tree?.children)) {
      return;
    }

    tree.children = transformNodes(tree.children, {
      currentDocRelativePath: getPublicDocRelativePath(file),
      removedPrimaryHeading: false,
    });
  };
}
