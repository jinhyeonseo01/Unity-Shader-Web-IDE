function getNormalizedFilePath(file) {
  const historyPath = Array.isArray(file?.history) && file.history.length > 0
    ? file.history[0]
    : "";
  return String(file?.path || historyPath || "").replace(/\\/g, "/");
}

function isIdeHelpMarkdownFile(file) {
  return getNormalizedFilePath(file).includes("/src/scripts/shader-viewer-v2/docs/content/");
}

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

function formatFenceLanguageLabel(language) {
  if (language === "csharp") {
    return "C#";
  }
  if (language === "shaderlab") {
    return "ShaderLab";
  }
  return String(language || "").toUpperCase();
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

function isExternalHref(href) {
  const normalized = String(href || "").trim().toLowerCase();
  return (
    normalized.startsWith("http://") ||
    normalized.startsWith("https://") ||
    normalized.startsWith("//")
  );
}

function mergeRelTokens(currentRel, requiredTokens) {
  const tokens = new Set(
    String(currentRel || "")
      .split(/\s+/u)
      .map((value) => value.trim().toLowerCase())
      .filter(Boolean),
  );

  for (const token of requiredTokens) {
    tokens.add(token);
  }

  return Array.from(tokens).join(" ");
}

function visitTree(parent, file) {
  if (!parent || !Array.isArray(parent.children)) {
    return;
  }

  const ideHelpFile = isIdeHelpMarkdownFile(file);

  for (let index = 0; index < parent.children.length; index += 1) {
    let node = parent.children[index];

    if (!isElement(node)) {
      if (Array.isArray(node?.children)) {
        visitTree(node, file);
      }
      continue;
    }

    if (node.tagName === "a" && ideHelpFile) {
      const href = getPropertyValue(node, "href");
      if (isExternalHref(href)) {
        node.properties = node.properties || {};
        node.properties.target = "_blank";
        node.properties.rel = mergeRelTokens(node.properties.rel, ["noopener", "noreferrer"]);
      }
    }

    if (node.tagName === "table") {
      if (!isElement(parent) || parent.tagName !== "div" || !getClassNames(parent).includes("md-table-wrap")) {
        node = createElement("div", { className: ["md-table-wrap"] }, [node]);
        parent.children[index] = node;
      }
      visitTree(node, file);
      continue;
    }

    if (node.tagName === "pre") {
      if (isElement(parent) && getClassNames(parent).includes("md-code-block")) {
        visitTree(node, file);
        continue;
      }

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

      if (language) {
        const wrapper = createElement(
          "div",
          {
            className: ["md-code-block", `md-code-block--${language}`],
            "data-code-lang": language,
          },
          [
            createElement(
              "div",
              { className: ["md-code-block__lang"] },
              [{ type: "text", value: formatFenceLanguageLabel(language) }],
            ),
            node,
          ],
        );
        parent.children[index] = wrapper;
        node = wrapper;
      }
    }

    visitTree(node, file);
  }
}

export default function rehypeMarkdownPresentation() {
  return (tree, file) => {
    visitTree(tree, file);
  };
}
