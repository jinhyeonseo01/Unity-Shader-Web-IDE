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

function getPropertyValue(node, propertyName) {
  if (!node?.properties) {
    return "";
  }
  const exact = node.properties[propertyName];
  if (typeof exact === "string" && exact.trim()) {
    return exact.trim();
  }
  const camel = propertyName.replace(/-([a-z])/g, (_match, letter) => letter.toUpperCase());
  const camelValue = node.properties[camel];
  if (typeof camelValue === "string" && camelValue.trim()) {
    return camelValue.trim();
  }
  return "";
}

function normalizeFenceLanguage(language) {
  const normalized = String(language || "").trim().toLowerCase();
  if (!normalized) {
    return "";
  }
  if (normalized === "c#" || normalized === "cs" || normalized === "csharp") {
    return "csharp";
  }
  if (normalized === "shader" || normalized === "shaderlab") {
    return "shaderlab";
  }
  return normalized;
}

function resolveCodeFenceLanguage(preNode, codeNode) {
  const candidates = [
    getPropertyValue(preNode, "data-language"),
    getPropertyValue(codeNode, "data-language"),
  ];

  for (const className of [...getClassNames(preNode), ...getClassNames(codeNode)]) {
    const match = className.match(/(?:lang|language)-([a-z0-9#+-]+)/iu);
    if (match?.[1]) {
      candidates.push(match[1]);
    }
  }

  for (const candidate of candidates) {
    const normalized = normalizeFenceLanguage(candidate);
    if (normalized) {
      return normalized;
    }
  }
  return "";
}

function getTextContent(node) {
  if (!node) {
    return "";
  }
  if (node.type === "text") {
    return String(node.value || "");
  }
  if (!Array.isArray(node.children)) {
    return "";
  }
  return node.children.map((child) => getTextContent(child)).join("");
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

    if (node.tagName === "pre") {
      const codeNode = node.children.find(
        (child) => isElement(child) && child.tagName === "code",
      );
      const language = resolveCodeFenceLanguage(node, codeNode);

      if (language === "mermaid" && codeNode) {
        parent.children[index] = createElement(
          "div",
          { className: ["mermaid"] },
          [{ type: "text", value: getTextContent(codeNode).replace(/\n$/, "") }],
        );
        continue;
      }
    }

    visitTree(node);
  }
}

export default function rehypeMarkdownPresentation() {
  return (tree) => {
    visitTree(tree);
  };
}
