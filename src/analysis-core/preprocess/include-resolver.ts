// Deterministic include resolution (no scoring heuristics).
//   "Packages/<packageName>/<path>"  -> "<ALIAS>/<path>" via the package alias map
//   relative paths                   -> resolved against the including file's folder
// File ids use the IDE form "<URP>/ShaderLibrary/Core.hlsl".

export type PackageAlias = { packageName: string; alias: string };

export const DEFAULT_PACKAGE_ALIASES: PackageAlias[] = [
  { packageName: "com.unity.render-pipelines.universal-config", alias: "<URP_CONFIG>" },
  { packageName: "com.unity.render-pipelines.universal", alias: "<URP>" },
  { packageName: "com.unity.render-pipelines.core", alias: "<CORE>" },
];

export function normalizePath(value: string): string {
  const parts: string[] = [];
  for (const part of value.replace(/\\/g, "/").split("/")) {
    if (part === "" || part === ".") continue;
    if (part === "..") {
      if (parts.length > 0 && parts[parts.length - 1] !== "..") parts.pop();
      else parts.push("..");
      continue;
    }
    parts.push(part);
  }
  return parts.join("/");
}

export function dirnameOf(fileId: string): string {
  const index = fileId.lastIndexOf("/");
  return index >= 0 ? fileId.slice(0, index) : "";
}

export function createIncludeResolver(params: {
  aliases?: PackageAlias[];
  exists: (fileId: string) => boolean;
  extraRoots?: string[]; // searched for <...> includes not found elsewhere (e.g. "<CGINCLUDES>")
}) {
  const aliases = params.aliases ?? DEFAULT_PACKAGE_ALIASES;
  return function resolveInclude(literal: string, fromFileId: string): string | null {
    const lit = literal.replace(/\\/g, "/").trim();
    for (const { packageName, alias } of aliases) {
      const prefix = `Packages/${packageName}/`;
      if (lit.startsWith(prefix)) {
        const candidate = `${alias}/${normalizePath(lit.slice(prefix.length))}`;
        return params.exists(candidate) ? candidate : null;
      }
    }
    const fromDir = dirnameOf(fromFileId);
    if (fromDir) {
      const [root, ...rest] = fromDir.split("/");
      const joined = normalizePath([...rest, lit].join("/"));
      if (!joined.startsWith("..")) {
        const candidate = `${root}/${joined}`;
        if (params.exists(candidate)) return candidate;
      }
    }
    for (const root of params.extraRoots ?? []) {
      const candidate = `${root}/${normalizePath(lit)}`;
      if (params.exists(candidate)) return candidate;
    }
    return null;
  };
}
