// Units a package file is analyzed in, under any keyword profile, in the same
// context the Index v5 generator used (its unit's `context`): the default
// host pass of a header, every pass of a .shader with its own passes, or the
// file alone. The worker and `check:file-view` share this, so a runtime view
// and the index view of the default profile come from the same units.

import { SourceFile } from "../text/source-file";
import { scanShaderStructure } from "../shaderlab/shaderlab-structure";
import { passListLabel, shaderStructureOutline } from "../shaderlab/shaderlab-outline";
import type { UnitServices } from "../services/services";
import { defaultHost, type HostPass } from "./host-bridge";
import type { WorkspaceAnalyzer } from "./workspace-analyzer";

/** Analysis context of a package file, as written in its Index v5 unit. */
export type PackageContext = { kind: string; shader?: string; subShader?: number; pass?: number };

/** A pass of a `.shader`, by SubShader and pass index. */
export type PassId = { subShader: number; pass: number };

/**
 * Host pass a header is analyzed in instead of its index context (the viewer's
 * host setting): a `.shader` and one of its passes, or null for the pass the
 * index rule picks in that shader (`autoHostPass`).
 */
export type AnalysisHost = { shader: string; pass: PassId | null };

/** A pass of a host `.shader` whose unit includes the header, as the pass selector lists it. */
export type HostPassChoice = PassId & { name: string; label: string; fileCount: number };

type PassRef = { subShader: number; pass: number; startLine: number; endLine: number };

export class PackageUnits {
  private readonly analyzer: WorkspaceAnalyzer;
  private readonly maxEntries: number;
  private readonly cache = new Map<string, Promise<UnitServices | null>>();
  // Files of each host pass unit under no keywords, by `shader|subShader.pass`.
  private readonly passFiles = new Map<string, Promise<string[] | null>>();

  constructor(analyzer: WorkspaceAnalyzer, options: { maxEntries?: number } = {}) {
    this.analyzer = analyzer;
    this.maxEntries = options.maxEntries ?? 64;
  }

  /** Forget cached analyses (a source they read changed). */
  clear(): void {
    this.cache.clear();
    this.passFiles.clear();
  }

  private analyze(fileId: string, keywords: readonly string[], pass?: { subShader: number; pass: number }): Promise<UnitServices | null> {
    const key = `${fileId}|${pass ? `${pass.subShader}.${pass.pass}` : ""}|${keywords.join(",")}`;
    let entry = this.cache.get(key);
    if (!entry) {
      if (this.cache.size >= this.maxEntries) this.cache.clear();
      entry = this.analyzer.analyze(fileId, 1, { keywords: [...keywords], pass }).then((r) => r?.services ?? null);
      this.cache.set(key, entry);
    }
    return entry;
  }

  /** Program passes of a .shader (each is its own translation unit). */
  async passes(fileId: string): Promise<PassRef[]> {
    const text = await this.analyzer.sourceText(fileId);
    if (text === null) return [];
    return scanShaderStructure(new SourceFile(fileId, text)).subShaders.flatMap((sub) =>
      sub.passes.flatMap((pass) => (pass.program
        ? [{ subShader: sub.index, pass: pass.index, startLine: pass.program.startLine, endLine: pass.program.endLine }]
        : [])));
  }

  /**
   * Passes of `shader` whose unit includes the header, in source order. Which
   * files a pass includes is read under no keywords, as the index build reads
   * it to pick a header's default host.
   */
  async hostPasses(fileId: string, shader: string): Promise<HostPassChoice[]> {
    const text = await this.analyzer.sourceText(shader);
    if (text === null) return [];
    const file = new SourceFile(shader, text);
    const structure = scanShaderStructure(file);
    const outline = new Map(shaderStructureOutline(file, structure).map((row) => [row.symbolId, row]));
    const choices: HostPassChoice[] = [];
    for (const sub of structure.subShaders) {
      for (const pass of sub.passes) {
        if (!pass.program) continue;
        const key = `${shader}|${sub.index}.${pass.index}`;
        let files = this.passFiles.get(key);
        if (!files) {
          files = this.analyzer.unitFiles(shader, { keywords: [], pass: { subShader: sub.index, pass: pass.index } });
          this.passFiles.set(key, files);
        }
        const included = await files;
        if (!included?.includes(fileId)) continue;
        const row = outline.get(`${shader}#pass:${sub.index}.${pass.index}`);
        const name = row?.name ?? pass.name ?? `Pass ${pass.index}`;
        choices.push({
          subShader: sub.index,
          pass: pass.index,
          name,
          label: passListLabel({ name, lightMode: pass.lightMode, subShader: sub.index }, structure.subShaders.length),
          fileCount: included.filter((id) => id !== shader && !id.startsWith("<unity>")).length,
        });
      }
    }
    return choices;
  }

  /** The pass of `host` the header is analyzed in: the chosen one, else (or when it does not include the header) the auto pass. */
  async hostPass(fileId: string, host: AnalysisHost): Promise<{ choices: HostPassChoice[]; auto: HostPassChoice | null; active: HostPassChoice | null }> {
    const choices = await this.hostPasses(fileId, host.shader);
    const auto = autoHostPass(host.shader, choices);
    const chosen = host.pass ? choices.find((c) => c.subShader === host.pass!.subShader && c.pass === host.pass!.pass) : undefined;
    return { choices, auto, active: chosen ?? auto };
  }

  private async hostUnit(fileId: string, host: AnalysisHost, keywords: readonly string[]): Promise<UnitServices | null> {
    const { active } = await this.hostPass(fileId, host);
    return active ? this.analyze(host.shader, keywords, active) : null;
  }

  /**
   * Every unit the file is analyzed in under `keywords` (sorted, unique). With
   * `line`, a .shader gives only the pass containing it (else its first pass).
   * With `host`, a header is analyzed in that host's pass when one includes
   * it. Empty for unknown contexts.
   */
  async unitsFor(fileId: string, context: PackageContext, keywords: readonly string[], line?: number, host?: AnalysisHost | null): Promise<UnitServices[]> {
    const done = (list: Array<UnitServices | null>) => list.filter((s): s is UnitServices => s !== null);
    if (context.kind === "host" && host) {
      const unit = await this.hostUnit(fileId, host, keywords);
      if (unit) return [unit];
    }
    if (context.kind === "host" && context.shader !== undefined) {
      return done([await this.analyze(context.shader, keywords, { subShader: context.subShader ?? 0, pass: context.pass ?? 0 })]);
    }
    if (context.kind === "standalone") return done([await this.analyze(fileId, keywords)]);
    if (context.kind === "own-passes") {
      let passes = await this.passes(fileId);
      if (line !== undefined && passes.length > 0) passes = [passes.find((p) => line >= p.startLine && line <= p.endLine) ?? passes[0]];
      const units: Array<UnitServices | null> = [];
      for (const p of passes) units.push(await this.analyze(fileId, keywords, p));
      return done(units);
    }
    return [];
  }
}

/**
 * The pass of one host shader the index rule (`defaultHost`) picks among the
 * passes that include a header: the one the index analyzes it in, when the
 * shader is its index host.
 */
export function autoHostPass(shader: string, choices: readonly HostPassChoice[]): HostPassChoice | null {
  const hosts = choices.map((c): HostPass & { choice: HostPassChoice } => ({
    shaderFileId: shader, subShaderIndex: c.subShader, passIndex: c.pass, passName: c.name, fileCount: c.fileCount, choice: c,
  }));
  const picked = defaultHost(new Map([["", hosts]]), "") as (HostPass & { choice: HostPassChoice }) | null;
  return picked?.choice ?? null;
}
