const PINNED_NODE_VERSION = "22.12.0";
const SECONDARY_SUPPORTED_NODE_VERSION = "24.12.0";
const SUPPORTED_NODE_RANGES = [
  {
    major: 22,
    minimum: [22, 12, 0],
    label: ">=22.12.0 <23",
  },
  {
    major: 24,
    minimum: [24, 12, 0],
    label: ">=24.12.0 <25",
  },
];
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
  SUPPORTED_NODE_RANGES.some(
    ({ major, minimum }) =>
      parsedNodeVersion[0] === major &&
      compareVersions(parsedNodeVersion, minimum) >= 0,
  );

if (isSupportedNode) {
  process.exit(0);
}

const lifecycleEvent = process.env.npm_lifecycle_event ?? "astro";
const targetCommand = lifecycleEvent.replace(/^pre/, "");

console.error("[astro-runtime] Unsupported Node.js runtime for local Astro commands.");
console.error(
  `[astro-runtime] Current: ${currentNodeVersion}. Supported local Astro runtimes: Node ${PINNED_NODE_VERSION} (default target, ${SUPPORTED_NODE_RANGES[0].label}) or Node ${SECONDARY_SUPPORTED_NODE_VERSION} (${SUPPORTED_NODE_RANGES[1].label}).`,
);
console.error(
  `[astro-runtime] \`pnpm ${targetCommand}\` is supported on Node 22.12.0+ <23 and Node 24.12.0+ <25 in this repo.`,
);
console.error(
  "[astro-runtime] `.nvmrc` and `.node-version` still pin Node 22.12.0 as the default local target.",
);
console.error(
  `[astro-runtime] Switch to Node ${PINNED_NODE_VERSION} or Node ${SECONDARY_SUPPORTED_NODE_VERSION} and retry.`,
);
process.exit(1);
