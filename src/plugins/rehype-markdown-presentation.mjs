const ADMONITION_TAG_NAMES = new Set(["note", "tip", "important", "warning", "caution"]);

function isElement(node) {
  return !!node && node.type === "element" && typeof node.tagName === "string";
}

function getClassNames(node) {
  const raw = node?.properties?.className;
  if (Array.isArray(raw)) {
    return raw.map((value) => String(value)).filter(Boolean);
  }
  if (typeof raw === "string") {
    return raw.split(/\s+/u).filter(Boolean);
  }
  return [];
}

function createElement(tagName, properties, children = []) {
  return {
    type: "element",
    tagName,
    properties,
    children,
  };
}

function toAdmonitionLabel(tagName) {
  return String(tagName || "").trim().toUpperCase();
}

function wrapAdmonition(node) {
  const kind = node.tagName;
  const existingClasses = getClassNames(node);
  const className = Array.from(
    new Set(["md-admonition", `md-admonition--${kind}`, ...existingClasses]),
  );
  const titleNode = createElement(
    "p",
    { className: ["md-admonition__label"] },
    [{ type: "text", value: toAdmonitionLabel(kind) }],
  );

  return createElement(
    "div",
    {
      ...node.properties,
      className,
      "data-admonition-kind": kind,
      "data-admonition-label": toAdmonitionLabel(kind),
    },
    [titleNode, ...(Array.isArray(node.children) ? node.children : [])],
  );
}

function visitTree(parent) {
  if (!parent || !Array.isArray(parent.children)) {
    return;
  }

  for (let index = 0; index < parent.children.length; index += 1) {
    let node = parent.children[index];

    if (!isElement(node)) {
      if (Array.isArray(node?.children)) {
        visitTree(node);
      }
      continue;
    }

    if (ADMONITION_TAG_NAMES.has(node.tagName)) {
      node = wrapAdmonition(node);
      parent.children[index] = node;
      visitTree(node);
      continue;
    }

    if (node.tagName === "table") {
      if (!isElement(parent) || parent.tagName !== "div" || !getClassNames(parent).includes("md-table-wrap")) {
        node = createElement("div", { className: ["md-table-wrap"] }, [node]);
        parent.children[index] = node;
      }
      visitTree(node);
      continue;
    }

    visitTree(node);
  }
}

export default function rehypeMarkdownPresentation() {
  return (tree) => {
    visitTree(tree);
  };
}
