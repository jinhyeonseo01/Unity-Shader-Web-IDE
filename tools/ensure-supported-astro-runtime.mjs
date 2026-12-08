// Runs before `pnpm dev|build|preview|check`: stops with a message when the
// Node version is outside `engines.node` in package.json (the one place the
// supported ranges are written, e.g. ">=22.18.0 <23 || >=24.12.0 <25"; the
// index generator needs Node's type stripping, on by default since 22.18).
// `.nvmrc` / `.node-version` pin the default local version.

import fs from "node:fs";

const { engines } = JSON.parse(fs.readFileSync(new URL("../package.json", import.meta.url), "utf8"));
const range = engines?.node ?? "";

const parse = (version) => /^v?(\d+)\.(\d+)\.(\d+)/.exec(version)?.slice(1).map(Number) ?? null;
const compare = (a, b) => a.reduce((result, part, i) => result || Math.sign(part - (b[i] ?? 0)), 0);
const satisfies = (version, comparator) => {
  const [, op, bound] = /^(>=|<=|>|<)?\s*(.+)$/.exec(comparator);
  const target = parse(/^\d+$/.test(bound) ? `${bound}.0.0` : bound);
  const c = compare(version, target);
  return { ">=": c >= 0, "<=": c <= 0, ">": c > 0, "<": c < 0 }[op ?? ">="];
};

const current = parse(process.versions.node);
const supported = range
  .split("||")
  .some((set) => set.trim().split(/\s+/).every((comparator) => satisfies(current, comparator)));
if (supported) process.exit(0);

const pinned = fs.readFileSync(new URL("../.nvmrc", import.meta.url), "utf8").trim();
const command = (process.env.npm_lifecycle_event ?? "astro").replace(/^pre/, "");
console.error(`[astro-runtime] Node ${process.versions.node} is not supported for \`pnpm ${command}\` (package.json engines: ${range}).`);
console.error(`[astro-runtime] Switch to Node ${pinned} (.nvmrc) or another version in that range and retry.`);
process.exit(1);
