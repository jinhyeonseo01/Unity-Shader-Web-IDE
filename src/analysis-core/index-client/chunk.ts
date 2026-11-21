// Shared between the generator (Node) and the index client (browser):
// which xref chunk holds a symbol id. FNV-1a 32-bit, synchronous everywhere.

export const XREF_CHUNKS = 32;

export function xrefChunkOf(symbolId: string): number {
  let hash = 0x811c9dc5;
  for (let i = 0; i < symbolId.length; i += 1) {
    hash ^= symbolId.charCodeAt(i);
    hash = Math.imul(hash, 0x01000193) >>> 0;
  }
  return hash % XREF_CHUNKS;
}

export function xrefChunkPath(n: number): string {
  return `xref/${String(n).padStart(2, "0")}.json`;
}

export function unitKey(fileId: string): string {
  // base64url of UTF-8, same as Buffer.from(fileId).toString("base64url")
  const bytes = new TextEncoder().encode(fileId);
  let binary = "";
  for (const b of bytes) binary += String.fromCharCode(b);
  return btoa(binary).replace(/\+/g, "-").replace(/\//g, "_").replace(/=+$/, "");
}

// The file that declares a symbol is the id prefix before the first '#'.
export function declaringFileOf(symbolId: string): string {
  const i = symbolId.indexOf("#");
  return i >= 0 ? symbolId.slice(0, i) : symbolId;
}
