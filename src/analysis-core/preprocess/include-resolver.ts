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
// Unity searches them for includes not found elsewhere. The preprocessor
// expands them like package files: units that include them need their macros
// and types. The index analyzes them like package
// files, mostly inside the analysis hosts of unit/builtin-hosts.ts (a .cginc
// alone gets the CGPROGRAM prologue), and they have entry pages under
// /builtin/.
export const BUILTIN_INCLUDE_ALIAS = "<BUILTIN>";

// Unity resolves `Assets/...` from the project folder, like `Packages/...`. The project's
// own files are the IDE workspace, whose file ids are `virtual:Assets/...`.
export const PROJECT_ASSETS_PREFIX = "Assets/";
export const WORKSPACE_FILE_ID_PREFIX = "virtual:";

// Repo folder of each file id scope, as synced by tools/sync-unity-packages.mjs.
export const PACKAGE_SOURCE_DIRS: Record<string, string> = {
  "<URP_CONFIG>": "Packages/com.unity.render-pipelines.universal-config",
  "<URP>": "Packages/com.unity.render-pipelines.universal",
  "<CORE>": "Packages/com.unity.render-pipelines.core",
  [BUILTIN_INCLUDE_ALIAS]: "Packages/unity-builtin-cgincludes",
};

/** Whether a file id is one of the synced package sources (any scope above). */
export const isPackageFileId = (fileId: string): boolean =>
  Object.keys(PACKAGE_SOURCE_DIRS).some((alias) => fileId.startsWith(`${alias}/`));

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

// Console graphics API headers ship in licensed platform packages
// (`UnityPlatforms/<platform>/...`), not in the public sources. Core's
// Common.hlsl includes one per console; without it TEXTURE2D, CBUFFER_START
// and the rest are undefined. The analyzer reads Core's D3D11.hlsl in its
// place: Core's own console header API/Switch.hlsl says it began as "a
// straight copy from D3D11.hlsl", and GameCore also defines SHADER_API_D3D11
// (docs/reviews/unity-injected-defines-2026-12-01.md).
export const PLATFORM_API_HEADER_STAND_INS: Readonly<Record<string, string>> = {
  "UnityPlatforms/GameCore/ShaderLibrary/API/GameCore.hlsl": "<CORE>/ShaderLibrary/API/D3D11.hlsl",
  "UnityPlatforms/PS4/ShaderLibrary/API/PSSL.hlsl": "<CORE>/ShaderLibrary/API/D3D11.hlsl",
  "UnityPlatforms/PS5/ShaderLibrary/API/PSSL.hlsl": "<CORE>/ShaderLibrary/API/D3D11.hlsl",
};

/**
 * An `#include` or `#include_with_pragmas` line, read without preprocessing
 * (the static include graph of the index and of workspace files):
 * [1] directive, [2] quote or `<`, [3] literal.
 */
export const INCLUDE_LINE_RE = /^\s*#\s*(include_with_pragmas|include)\s*([<"])([^">]+)[">]/;

export function createIncludeResolver(params: {
  aliases?: PackageAlias[];
  exists: (fileId: string) => boolean;
  extraRoots?: string[]; // searched for includes not found elsewhere (default: the built-in CGIncludes)
  standIns?: Readonly<Record<string, string>>; // default: PLATFORM_API_HEADER_STAND_INS
}) {
  const aliases = params.aliases ?? DEFAULT_PACKAGE_ALIASES;
  const extraRoots = params.extraRoots ?? [BUILTIN_INCLUDE_ALIAS];
  const standIns = params.standIns ?? PLATFORM_API_HEADER_STAND_INS;
  return function resolveInclude(literal: string, fromFileId: string): string | null {
    const lit = literal.replace(/\\/g, "/").trim();
    for (const { packageName, alias } of aliases) {
      const prefix = `Packages/${packageName}/`;
      if (lit.startsWith(prefix)) {
        const candidate = `${alias}/${normalizePath(lit.slice(prefix.length))}`;
        return params.exists(candidate) ? candidate : null;
      }
    }
    if (lit.startsWith(PROJECT_ASSETS_PREFIX)) {
      const candidate = `${WORKSPACE_FILE_ID_PREFIX}${normalizePath(lit)}`;
      if (params.exists(candidate)) return candidate;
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
    const standIn = standIns[normalizePath(lit)];
    return standIn && params.exists(standIn) ? standIn : null;
  };
}
