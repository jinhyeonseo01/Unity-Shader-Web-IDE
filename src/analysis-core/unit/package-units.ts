// Units a package file is analyzed in, under any keyword profile, in the same
// context the Index v5 generator used (its unit's `context`): the default
// host pass of a header, every pass of a .shader with its own passes, or the
// file alone. The worker and `check:file-view` share this, so a runtime view
// and the index view of the default profile come from the same units.

import { SourceFile } from "../text/source-file";
import { scanShaderStructure } from "../shaderlab/shaderlab-structure";
import type { UnitServices } from "../services/services";
import type { WorkspaceAnalyzer } from "./workspace-analyzer";

/** Analysis context of a package file, as written in its Index v5 unit. */
export type PackageContext = { kind: string; shader?: string; subShader?: number; pass?: number };

/**
 * Host pass a header is analyzed in instead of its index context (the viewer's
 * host setting, plan §3.11.3): a `.shader` and optionally a line in one of its
 * pass programs (else its first pass that includes the header).
 */
export type AnalysisHost = { shader: string; line: number | null };

type PassRef = { subShader: number; pass: number; startLine: number; endLine: number };

export class PackageUnits {
  private readonly analyzer: WorkspaceAnalyzer;
  private readonly maxEntries: number;
  private readonly cache = new Map<string, Promise<UnitServices | null>>();

  constructor(analyzer: WorkspaceAnalyzer, options: { maxEntries?: number } = {}) {
    this.analyzer = analyzer;
    this.maxEntries = options.maxEntries ?? 64;
  }

  /** Forget cached analyses (a source they read changed). */
  clear(): void {
    this.cache.clear();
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
   * The pass of `host` the header is analyzed in: the pass whose program holds
   * `host.line` (else the first one after it), or every pass in order; the
   * first whose unit includes the header. Null when none does.
   */
  private async hostUnit(fileId: string, host: AnalysisHost, keywords: readonly string[]): Promise<UnitServices | null> {
    let passes = await this.passes(host.shader);
    if (host.line !== null) {
      const at = host.line;
      const chosen = passes.find((p) => at >= p.startLine && at <= p.endLine) ?? passes.find((p) => p.startLine >= at);
      passes = chosen ? [chosen] : [];
    }
    for (const p of passes) {
      const services = await this.analyze(host.shader, keywords, p);
      if (services?.unit.result.files.has(fileId)) return services;
    }
    return null;
  }

  /**
   * Every unit the file is analyzed in under `keywords` (sorted, unique). With
   * `line`, a .shader gives only the pass containing it (else its first pass).
   * With `host`, a header is analyzed in that host's pass when one includes
   * it. Empty for link-only files and unknown contexts.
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
