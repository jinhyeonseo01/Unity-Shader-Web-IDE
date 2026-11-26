// Labels shared by the source list pages (folder pages, /ide/files/, /symbols/).

const TYPE_LABELS = {
  shader: "ShaderLab",
  hlsl: "HLSL",
  compute: "Compute shader",
  cginc: "CG include",
};

const PACKAGE_NAMES = {
  "<URP>": "com.unity.render-pipelines.universal",
  "<CORE>": "com.unity.render-pipelines.core",
  "<URP_CONFIG>": "com.unity.render-pipelines.universal-config",
  "<BUILTIN>": "Unity built-in CGIncludes",
};

/** Unity package (or built-in shader set) name of a file or folder id (`<URP>/...`), or "". */
export function packageNameOf(folderId) {
  return PACKAGE_NAMES[String(folderId || "").split("/")[0]] ?? "";
}

/** Type column text of a source file, from its extension. */
export function sourceTypeLabel(fileName) {
  const extension = /\.([a-z]+)$/i.exec(String(fileName || ""))?.[1]?.toLowerCase() ?? "";
  return TYPE_LABELS[extension] ?? "HLSL";
}

export function formatCount(value) {
  return Number(value || 0).toLocaleString("en-US");
}

const PACKAGE_LABELS = {
  "<URP>": "URP",
  "<CORE>": "SRP Core",
  "<URP_CONFIG>": "URP Config",
  "<BUILTIN>": "Built-in",
};

/** Short package label (URP, SRP Core) of a file or folder id. */
export function packageLabelOf(id) {
  return PACKAGE_LABELS[String(id || "").split("/")[0]] ?? "Unity";
}

/** "1 file", "12 files". */
export function countOf(value, noun) {
  return `${formatCount(value)} ${noun}${Number(value) === 1 ? "" : "s"}`;
}
