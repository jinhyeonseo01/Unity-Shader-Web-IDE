// Analysis of editable (workspace) files. The preprocessor reads includes
// synchronously, but in a browser worker package sources arrive over the
// network, so this analyzer runs the preprocessor, collects includes it could
// not load, fetches them, and repeats until the include closure is complete.
//
// .shader files are analyzed as one pass unit (the pass containing the cursor
// line, or the first pass); .hlsl files standalone with platform defines.

import { SourceFile } from "../text/source-file";
import { preprocess, type PreprocessResult } from "../preprocess/preprocessor";
import { createIncludeResolver, DEFAULT_PACKAGE_ALIASES, type PackageAlias } from "../preprocess/include-resolver";
import { scanShaderStructure } from "../shaderlab/shaderlab-structure";
import { preprocessUnityPass, UNITY_PLATFORM_DEFINES, UNITY_STAGE_DEFINES, type UnityPlatformId } from "./unity-pass-unit";
import { UnitServices } from "../services/services";

export type WorkspaceAnalyzerOptions = {
  fetchSource: (fileId: string) => Promise<string | null>; // package and workspace sources
  // Whether a resolved include target exists. Default: every well-formed path
  // (existence is then learned by fetching). With a real check, a relative
  // include that is not a workspace file falls through to the package and
  // built-in include roots (e.g. `#include "UnityCG.cginc"`).
  exists?: (fileId: string) => boolean;
  aliases?: PackageAlias[];
  platform?: UnityPlatformId;
  keywords?: string[];
  maxRounds?: number;
};

export class WorkspaceAnalyzer {
  private readonly options: WorkspaceAnalyzerOptions;
  private readonly files = new Map<string, SourceFile | null>();
  private readonly overlays = new Map<string, string>(); // live editor text by fileId

  private readonly resolveInclude: (literal: string, fromFileId: string, angled: boolean) => string | null;

  constructor(options: WorkspaceAnalyzerOptions) {
    this.options = options;
    this.resolveInclude = createIncludeResolver({ aliases: options.aliases ?? DEFAULT_PACKAGE_ALIASES, exists: options.exists ?? (() => true) });
  }

  setDocument(fileId: string, text: string): void {
    this.overlays.set(fileId, text);
    this.files.set(fileId, new SourceFile(fileId, text));
  }

  /** Forget a workspace file (deleted or renamed); the next analysis fetches it again. */
  removeDocument(fileId: string): void {
    this.overlays.delete(fileId);
    this.files.delete(fileId);
  }

  private load = (fileId: string): SourceFile | null => this.files.get(fileId) ?? null;

  private async fetchMissing(result: PreprocessResult): Promise<boolean> {
    const missing = new Set<string>();
    for (const inc of result.includes) {
      if (inc.targetFileId && !inc.linkOnly && !this.files.has(inc.targetFileId)) missing.add(inc.targetFileId);
    }
    if (missing.size === 0) return false;
    await Promise.all([...missing].map(async (fileId) => {
      const text = this.overlays.get(fileId) ?? (await this.options.fetchSource(fileId));
      this.files.set(fileId, text === null ? null : new SourceFile(fileId, text));
    }));
    return true;
  }

  async analyze(fileId: string, cursorLine = 1): Promise<{ services: UnitServices; rounds: number; passName: string | null } | null> {
    if (!this.files.has(fileId)) {
      const text = this.overlays.get(fileId) ?? (await this.options.fetchSource(fileId));
      this.files.set(fileId, text === null ? null : new SourceFile(fileId, text));
    }
    const file = this.load(fileId);
    if (!file) return null;
    const platform = this.options.platform ?? "d3d";
    const maxRounds = this.options.maxRounds ?? 32;

    const runOnce = (): { result: PreprocessResult; passName: string | null } | null => {
      if (fileId.endsWith(".shader")) {
        const structure = scanShaderStructure(file);
        let target: { sub: number; pass: number; name: string | null } | null = null;
        for (const sub of structure.subShaders) {
          for (const pass of sub.passes) {
            if (!pass.program) continue;
            target ??= { sub: sub.index, pass: pass.index, name: pass.name };
            if (cursorLine >= pass.program.startLine && cursorLine <= pass.program.endLine) target = { sub: sub.index, pass: pass.index, name: pass.name };
          }
        }
        if (!target) return null;
        const unit = preprocessUnityPass({
          file, structure, subShaderIndex: target.sub, passIndex: target.pass, platform, stage: "fragment",
          keywords: this.options.keywords ?? [], resolveInclude: this.resolveInclude, loadFile: this.load,
        });
        return unit ? { result: unit.result, passName: target.name } : null;
      }
      const result = preprocess({
        segments: [{ file }],
        predefined: { ...UNITY_PLATFORM_DEFINES[platform], ...UNITY_STAGE_DEFINES.fragment, SHADER_TARGET: "45" },
        resolveInclude: this.resolveInclude,
        loadFile: this.load,
      });
      return { result, passName: null };
    };

    let rounds = 0;
    let run = runOnce();
    while (run && rounds < maxRounds && (await this.fetchMissing(run.result))) {
      rounds += 1;
      run = runOnce();
    }
    if (!run) return null;
    return { services: UnitServices.analyze(run.result), rounds, passName: run.passName };
  }
}
