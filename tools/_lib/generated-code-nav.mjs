import path from "node:path";

export function toPosixPath(value) {
  return String(value || "").replace(/\\/g, "/");
}

export function convertSourcePathToAlias(sourcePath, { urpRoot, coreRoot } = {}) {
  const normalizedSource = toPosixPath(path.resolve(sourcePath || ""));
  const urp = urpRoot ? toPosixPath(path.resolve(urpRoot)) : "";
  const core = coreRoot ? toPosixPath(path.resolve(coreRoot)) : "";

  if (urp && normalizedSource.startsWith(`${urp}/`)) {
    return `<URP>/${normalizedSource.slice(urp.length + 1)}`;
  }
  if (core && normalizedSource.startsWith(`${core}/`)) {
    return `<CORE>/${normalizedSource.slice(core.length + 1)}`;
  }
  return normalizedSource;
}

export function convertAliasToCodeDocRelativePath(aliasPath) {
  const normalized = toPosixPath(aliasPath);
  if (normalized.startsWith("<URP>/")) {
    return `code/URP/${normalized.slice("<URP>/".length)}.md`;
  }
  if (normalized.startsWith("<CORE>/")) {
    return `code/CORE/${normalized.slice("<CORE>/".length)}.md`;
  }

  const safe = normalized.replace(/^<+|>+$/g, "").replace(/^\/+|\/+$/g, "") || "unknown";
  return `code/UNKNOWN/${safe}.md`;
}

export function convertAliasToCodeDocAbsolutePath(aliasPath, versionRoot) {
  const relativePath = convertAliasToCodeDocRelativePath(aliasPath);
  return path.join(versionRoot, ...relativePath.split("/"));
}

export function getRelativePathForMarkdownLink(fromFile, toFile) {
  const fromDir = path.dirname(path.resolve(fromFile));
  const toAbsolute = path.resolve(toFile);
  const relative = path.relative(fromDir, toAbsolute);
  return toPosixPath(relative);
}

export function newSymbolAnchorId(kind, name, line) {
  const safe = String(name || "")
    .toLowerCase()
    .replace(/[^a-z0-9]+/g, "-")
    .replace(/^-+|-+$/g, "") || "sym";
  return `${kind}-${safe}-l${Number(line)}`;
}

