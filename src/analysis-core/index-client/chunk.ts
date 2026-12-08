// Index v5 format rules shared by the generator (Node), the index client
// (browser) and the checks: xref chunk of a symbol id (FNV-1a 32-bit,
// synchronous everywhere), unit file keys, and profile masks.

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

/**
 * Profile mask of a row found in profiles `bits` of a file whose units toggle
 * `fileBits` (bit 0 = no keywords, bit k = keyword k alone; profiles no unit
 * toggles equal bit 0). null = every profile; "-1,7" = all but these bits;
 * "+3" = only these bits.
 */
export function encodeProfileMask(bits: ReadonlySet<number>, fileBits: Iterable<number>): string | null {
  const sorted = (xs: Iterable<number>) => [...xs].sort((a, b) => a - b).join(",");
  if (!bits.has(0)) return `+${sorted(bits)}`;
  const missing = [...fileBits].filter((b) => !bits.has(b));
  return missing.length ? `-${sorted(missing)}` : null;
}

/**
 * Whether a row with `mask` belongs to a selection of profile bits ([] = bit
 * 0). The index holds single-keyword profiles, so several selected keywords
 * are approximated as independent: a row is in unless a selected keyword
 * removes it, and a row only some keywords add is in when one is selected.
 * Exact for one keyword.
 */
export function rowInProfile(mask: string | undefined, selection: readonly number[]): boolean {
  if (!mask) return true;
  const bits = mask.slice(1).split(",").map(Number);
  const hit = selection.some((b) => bits.includes(b));
  return mask[0] === "-" ? !hit : hit;
}

// The file that declares a symbol is the id prefix before the first '#'.
export function declaringFileOf(symbolId: string): string {
  const i = symbolId.indexOf("#");
  return i >= 0 ? symbolId.slice(0, i) : symbolId;
}
