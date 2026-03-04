import fs from "node:fs";
import path from "node:path";

const generatedRoot = path.join(process.cwd(), "book", "public", "generated");
const versionDirPattern = /^urp-[^/]+$/i;
const versionSorter = new Intl.Collator("en", {
  numeric: true,
  sensitivity: "base",
});

type ViewerManifestShape = {
  files?: Array<{ fileId?: unknown }>;
};

export type ViewerPageContext = {
  versionDir: string;
  defaultFileId: string | null;
};

function hasViewerManifest(versionDir: string): boolean {
  return fs.existsSync(path.join(generatedRoot, versionDir, "viewer-v2", "manifest.json"));
}

function listViewerVersionDirs(): string[] {
  if (!fs.existsSync(generatedRoot)) {
    return [];
  }

  return fs
    .readdirSync(generatedRoot, { withFileTypes: true })
    .filter((entry) => entry.isDirectory() && versionDirPattern.test(entry.name))
    .map((entry) => entry.name)
    .filter((versionDir) => hasViewerManifest(versionDir));
}

function resolveDefaultFileId(versionDir: string): string | null {
  const manifestPath = path.join(generatedRoot, versionDir, "viewer-v2", "manifest.json");
  try {
    const raw = fs.readFileSync(manifestPath, "utf8");
    const manifest = JSON.parse(raw) as ViewerManifestShape;
    const firstFile = manifest.files?.find((entry) => typeof entry.fileId === "string");
    return typeof firstFile?.fileId === "string" ? firstFile.fileId : null;
  } catch {
    return null;
  }
}

export function resolveViewerPageContext(): ViewerPageContext {
  const versionDirs = listViewerVersionDirs();
  if (versionDirs.length === 0) {
    throw new Error(
      `Viewer V2 manifest not found under ${generatedRoot}. Run \`pnpm gen:shader-viewer-index-v2\` first.`,
    );
  }

  const versionDir = [...versionDirs].sort((a, b) => versionSorter.compare(a, b)).at(-1)!;
  return {
    versionDir,
    defaultFileId: resolveDefaultFileId(versionDir),
  };
}
