// `pnpm astro` prints the project's build commands instead of running the Astro CLI.
const sections = [
  ["Build", [
    "pnpm build            # builds the index only when Packages/ or the analyzer changed, then the site",
  ]],
  ["Verify", [
    "pnpm verify           # index, core tests, determinism, file views, runtime, build, site checks",
  ]],
  ["Deploy (work on dev, merge into preview when it builds; Cloudflare Pages deploys main)", [
    "pnpm release:index    # on preview; then commit release/index-v5",
    "git checkout main && git merge --no-ff preview && git push origin main",
  ]],
  ["Astro CLI directly", [
    "pnpm exec astro <command>",
  ]],
];

for (const [title, commands] of sections) {
  console.log(`\n${title}:`);
  for (const command of commands) console.log(`  ${command}`);
}
console.log("");
