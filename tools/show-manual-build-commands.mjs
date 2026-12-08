// `pnpm astro` prints the project's build commands instead of running the Astro CLI.
const sections = [
  ["Build", [
    "pnpm build            # builds the index only when Packages/ or the analyzer changed, then the site",
  ]],
  ["Verify", [
    "pnpm verify           # index, core tests, determinism, file views, runtime, build, site checks",
  ]],
  ["Deploy (Cloudflare Pages builds the site from what is pushed to main)", [
    "pnpm release:index    # then commit release/index-v5",
    "git push",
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
