const manualSteps = [
  "pnpm gen:all",
  "pnpm build",
];

const optionalChecks = [
  "pnpm check:shader-viewer-index-v2",
  "pnpm check:runtime",
  "pnpm check:site",
];

console.log("");
console.log("Manual pre-deploy build checklist:");
for (const [index, command] of manualSteps.entries()) {
  console.log(`${index + 1}. ${command}`);
}

console.log("");
console.log("Optional verification:");
for (const command of optionalChecks) {
  console.log(`- ${command}`);
}

console.log("");
console.log("If you intended to run Astro CLI directly:");
console.log("- pnpm exec astro <command>");
console.log("");
