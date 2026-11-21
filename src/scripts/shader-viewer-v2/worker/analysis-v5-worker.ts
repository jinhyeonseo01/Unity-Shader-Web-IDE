/// <reference lib="webworker" />
// Phase 5: analysis worker for editable workspace files, running the new
// analysis core (WorkspaceAnalyzer). Package include sources are fetched from
// the Index v5 `sources/` folder; workspace sources come from the editor.
//
// Request:  { id, method: "analyze" | "definition" | "references" | "hover" | "inactive", fileId, text?, line?, col? }
// Response: { id, ok, result } — positions are 1-based lines/columns.

import { WorkspaceAnalyzer } from "../../../analysis-core/unit/workspace-analyzer";
import { unitKey } from "../../../analysis-core/index-client/chunk";
import type { UnitServices } from "../../../analysis-core/services/services";
import type { Location } from "../../../analysis-core/preprocess/preprocessor";

declare const self: DedicatedWorkerGlobalScope;

type Request = { id: number; method: string; fileId: string; text?: string; line?: number; col?: number };

let basePromise: Promise<string | null> | null = null;
const base = () => {
  basePromise ??= fetch("/generated/v5/current.json")
    .then((r) => (r.ok ? r.json() : null))
    .then((j: { root?: string } | null) => (j?.root ? `/generated/v5/${j.root}/` : null))
    .catch(() => null);
  return basePromise;
};

const analyzer = new WorkspaceAnalyzer({
  fetchSource: async (fileId) => {
    if (fileId.startsWith("virtual:")) return null; // workspace files arrive through setDocument
    const root = await base();
    if (!root) return null;
    const response = await fetch(`${root}sources/${unitKey(fileId)}.txt`);
    return response.ok ? response.text() : null;
  },
});

const cache = new Map<string, { text: string; line: number; services: UnitServices }>();

async function servicesFor(fileId: string, text: string | undefined, line: number): Promise<UnitServices | null> {
  const cached = cache.get(fileId);
  if (cached && text !== undefined && cached.text === text && (!fileId.endsWith(".shader") || cached.line === line)) return cached.services;
  if (text !== undefined) analyzer.setDocument(fileId, text);
  const analyzed = await analyzer.analyze(fileId, line);
  if (!analyzed) return null;
  cache.set(fileId, { text: text ?? "", line, services: analyzed.services });
  return analyzed.services;
}

function toPosition(services: UnitServices, loc: Location) {
  const file = services.unit.result.files.get(loc.fileId);
  if (!file) return null;
  const start = file.positionOf(loc.start);
  return { fileId: loc.fileId, line: start.line, col: start.col, length: Math.max(1, loc.end - loc.start) };
}

function offsetOf(services: UnitServices, fileId: string, line: number, col: number): number | null {
  const file = services.unit.result.files.get(fileId);
  return file ? file.offsetOf({ line, col }) : null;
}

async function handle(req: Request): Promise<unknown> {
  const line = req.line ?? 1;
  const services = await servicesFor(req.fileId, req.text, line);
  if (!services) return null;
  if (req.method === "analyze") return { ok: true };
  if (req.method === "inactive") {
    return (services.unit.result.inactiveRanges.get(req.fileId) ?? []).map((r) => ({ startLine: r.startLine, endLine: r.endLine }));
  }
  const offset = offsetOf(services, req.fileId, line, req.col ?? 1);
  if (offset === null) return null;
  if (req.method === "definition") return services.definition(req.fileId, offset).map((l) => toPosition(services, l)).filter(Boolean);
  if (req.method === "references") return services.references(req.fileId, offset).map((l) => toPosition(services, l)).filter(Boolean);
  if (req.method === "hover") {
    const h = services.hover(req.fileId, offset);
    return h ? { title: h.title, kind: h.kind, location: h.location ? toPosition(services, h.location) : null } : null;
  }
  return null;
}

self.addEventListener("message", (event: MessageEvent<Request>) => {
  const req = event.data;
  handle(req)
    .then((result) => self.postMessage({ id: req.id, ok: true, result }))
    .catch((error: unknown) => self.postMessage({ id: req.id, ok: false, error: String(error) }));
});
