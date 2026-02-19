import fs from "node:fs/promises";
import path from "node:path";

const DEFAULT_CONFIG = {
  generatedRoot: "book/generated",
  publicGeneratedRoot: "book/public/generated",
  versionPrefix: "urp-",
  versionDirPattern: "^urp-[^/]+$",
  packages: [
    {
      scope: "URP",
      alias: "<URP>",
      packageName: "com.unity.render-pipelines.universal",
      required: true,
      sourceSubdirs: ["ShaderLibrary", "Shaders"],
      isPrimary: true,
    },
    {
      scope: "CORE",
      alias: "<CORE>",
      packageName: "com.unity.render-pipelines.core",
      required: false,
      sourceSubdirs: ["ShaderLibrary"],
      isPrimary: false,
    },
  ],
  featuredShaderAliases: [
    "<URP>/Shaders/Lit.shader",
    "<URP>/Shaders/Unlit.shader",
    "<URP>/Shaders/ComplexLit.shader",
    "<URP>/Shaders/SimpleLit.shader",
    "<URP>/Shaders/BakedLit.shader",
  ],
};

function normalizePackage(pkg) {
  return {
    scope: String(pkg.scope || "").trim() || "UNKNOWN",
    alias: String(pkg.alias || "").trim() || `<${String(pkg.scope || "UNKNOWN").trim()}>`,
    packageName: String(pkg.packageName || "").trim(),
    required: Boolean(pkg.required),
    sourceSubdirs: Array.isArray(pkg.sourceSubdirs)
      ? pkg.sourceSubdirs.map((value) => String(value)).filter(Boolean)
      : ["ShaderLibrary"],
    isPrimary: Boolean(pkg.isPrimary),
  };
}

function mergeConfig(raw) {
  const packages = Array.isArray(raw?.packages)
    ? raw.packages.map(normalizePackage).filter((pkg) => pkg.packageName)
    : DEFAULT_CONFIG.packages.map((pkg) => ({ ...pkg }));
  const hasPrimary = packages.some((pkg) => pkg.isPrimary);
  if (!hasPrimary && packages.length > 0) {
    packages[0].isPrimary = true;
  }

  const featuredShaderAliases = Array.isArray(raw?.featuredShaderAliases)
    ? raw.featuredShaderAliases.map((value) => String(value)).filter(Boolean)
    : [...DEFAULT_CONFIG.featuredShaderAliases];

  return {
    generatedRoot: String(raw?.generatedRoot || DEFAULT_CONFIG.generatedRoot),
    publicGeneratedRoot: String(raw?.publicGeneratedRoot || DEFAULT_CONFIG.publicGeneratedRoot),
    versionPrefix: String(raw?.versionPrefix || DEFAULT_CONFIG.versionPrefix),
    versionDirPattern: String(raw?.versionDirPattern || DEFAULT_CONFIG.versionDirPattern),
    packages,
    featuredShaderAliases,
  };
}

export async function loadGeneratedPipelineConfig(repoRoot) {
  const configPath = path.join(repoRoot, "tools", "generated-pipeline.config.json");
  try {
    const rawText = await fs.readFile(configPath, "utf8");
    return mergeConfig(JSON.parse(rawText));
  } catch {
    return mergeConfig(DEFAULT_CONFIG);
  }
}

export function sortVersionDirNames(values) {
  return values
    .slice()
    .sort((a, b) => a.localeCompare(b, undefined, { numeric: true, sensitivity: "base" }));
}

export function getVersionDirRegex(config) {
  try {
    return new RegExp(config.versionDirPattern);
  } catch {
    return /^urp-[^/]+$/;
  }
}

export async function listVersionDirs(rootPath, versionDirRegex) {
  let entries = [];
  try {
    entries = await fs.readdir(rootPath, { withFileTypes: true });
  } catch {
    return [];
  }
  const names = entries
    .filter((entry) => entry.isDirectory() && versionDirRegex.test(entry.name))
    .map((entry) => entry.name);
  return sortVersionDirNames(names);
}

export function buildVersionDir(config, version) {
  const prefix = String(config.versionPrefix || "urp-");
  const normalizedVersion = String(version || "unknown").trim() || "unknown";
  return `${prefix}${normalizedVersion}`;
}

export function toPosixPath(value) {
  return String(value).replace(/\\/g, "/");
}

