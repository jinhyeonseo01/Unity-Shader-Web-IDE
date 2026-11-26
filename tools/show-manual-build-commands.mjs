// `pnpm astro` prints the project's build commands instead of running the Astro CLI.
const sections = [
  ["Build", [
    "pnpm build            # builds the index only when Packages/ or the analyzer changed, then the site",
  ]],
  ["Verify", [
    "pnpm verify           # index, core tests, determinism, file views, runtime, build, site checks",
  ]],
  ["Deploy (from this machine; uploads dist/ to Cloudflare Pages)", [
    "pnpm deploy:pages",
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
