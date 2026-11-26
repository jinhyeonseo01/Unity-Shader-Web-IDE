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

// The editor's built-in CGIncludes (UnityCG.cginc, SpeedTreeWind.cginc, ...).
// Unity searches them for includes not found elsewhere. They are link-only
// (plan Phase 3 decision): includes resolve to them, but the preprocessor
// never expands their text and the index never analyzes them.
export const BUILTIN_INCLUDE_ALIAS = "<BUILTIN>";

export function isLinkOnlyIncludeFileId(fileId: string): boolean {
  return fileId.startsWith(`${BUILTIN_INCLUDE_ALIAS}/`);
}

/**
 * Includes the preprocessor does not expand: the built-in CGIncludes except
 * their .hlsl support headers. Package code includes those for their macros
 * (`ShaderApiReflectionSupport.hlsl` defines `UNITY_EXPORT_REFLECTION`), so
 * they are expanded like package files, though the index still does not
 * analyze them (plan §3.13.4 PA1).
 */
export function isUnexpandedIncludeFileId(fileId: string): boolean {
  return isLinkOnlyIncludeFileId(fileId) && !/.hlsl$/i.test(fileId);
}

// Repo folder of each file id scope, as synced by tools/sync-unity-packages.mjs.
export const PACKAGE_SOURCE_DIRS: Record<string, string> = {
  "<URP_CONFIG>": "Packages/com.unity.render-pipelines.universal-config",
  "<URP>": "Packages/com.unity.render-pipelines.universal",
  "<CORE>": "Packages/com.unity.render-pipelines.core",
  [BUILTIN_INCLUDE_ALIAS]: "Packages/unity-builtin-cgincludes",
};

/** Scopes whose files are analyzed (every scope except the link-only built-in includes). */
export const ANALYZED_PACKAGE_SOURCE_DIRS: Record<string, string> = Object.fromEntries(
  Object.entries(PACKAGE_SOURCE_DIRS).filter(([alias]) => alias !== BUILTIN_INCLUDE_ALIAS),
);

/** Repo-relative source path of a package file id, or null for other ids. */
export function packageSourcePath(fileId: string): string | null {
  for (const [alias, dir] of Object.entries(PACKAGE_SOURCE_DIRS)) {
    if (fileId.startsWith(`${alias}/`)) return `${dir}/${fileId.slice(alias.length + 1)}`;
  }
  return null;
}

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
  extraRoots?: string[]; // searched for includes not found elsewhere (default: the built-in CGIncludes)
}) {
  const aliases = params.aliases ?? DEFAULT_PACKAGE_ALIASES;
  const extraRoots = params.extraRoots ?? [BUILTIN_INCLUDE_ALIAS];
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
    for (const root of extraRoots) {
      const candidate = `${root}/${normalizePath(lit)}`;
      if (params.exists(candidate)) return candidate;
    }
    return null;
  };
}
