export function normalizePathSlashes(input: string): string {
  return input.replace(/\\/g, "/");
}

export function trimSlashes(input: string): string {
  return input.replace(/^\/+/, "").replace(/\/+$/, "");
}

export function stripLeadingSlashes(input: string): string {
  return input.replace(/^\/+/, "");
}
