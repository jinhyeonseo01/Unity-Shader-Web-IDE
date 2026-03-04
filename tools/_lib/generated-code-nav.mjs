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

export function getRelativePathForMarkdownLink(fromFile, toFile) {
  const fromDir = path.dirname(path.resolve(fromFile));
  const toAbsolute = path.resolve(toFile);
  const relative = path.relative(fromDir, toAbsolute);
  return toPosixPath(relative);
}

