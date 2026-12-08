export function normalizeIncludeLiteral(value: string | undefined): string {
  return String(value || "").trim().replace(/\\/g, "/");
}
