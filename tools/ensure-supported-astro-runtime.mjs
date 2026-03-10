const PINNED_NODE_VERSION = "22.12.0";
const MINIMUM_NODE_VERSION = [22, 12, 0];
const currentNodeVersion = process.versions.node;

function parseSemver(version) {
  const match = /^(\d+)\.(\d+)\.(\d+)/.exec(version);
  if (!match) {
    return null;
  }
  return match.slice(1).map((part) => Number(part));
}

function compareVersions(left, right) {
  for (let index = 0; index < Math.max(left.length, right.length); index += 1) {
    const leftPart = left[index] ?? 0;
    const rightPart = right[index] ?? 0;
    if (leftPart > rightPart) {
      return 1;
    }
    if (leftPart < rightPart) {
      return -1;
    }
  }
  return 0;
}

const parsedNodeVersion = parseSemver(currentNodeVersion);
const isSupportedNode =
  parsedNodeVersion !== null &&
  parsedNodeVersion[0] === 22 &&
  compareVersions(parsedNodeVersion, MINIMUM_NODE_VERSION) >= 0;

if (isSupportedNode) {
  process.exit(0);
}

const lifecycleEvent = process.env.npm_lifecycle_event ?? "astro";
const targetCommand = lifecycleEvent.replace(/^pre/, "");

console.error("[astro-runtime] Unsupported Node.js runtime for local Astro commands.");
console.error(
  `[astro-runtime] Current: ${currentNodeVersion}. Supported local Astro runtime: Node ${PINNED_NODE_VERSION} (allowed range: >=22.12.0 <23).`,
);
console.error(
  `[astro-runtime] \`pnpm ${targetCommand}\` is intentionally supported only on Node 22 in this repo.`,
);
console.error(
  "[astro-runtime] Node 24 is currently unsupported for `pnpm dev`, `pnpm build`, `pnpm check`, and `pnpm preview`.",
);
console.error(`[astro-runtime] Switch to Node ${PINNED_NODE_VERSION} and retry.`);
process.exit(1);
