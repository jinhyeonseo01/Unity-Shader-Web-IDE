// Uploads the locally built dist/ to Cloudflare Pages (plan Phase 7: the index
// is generated locally, never in a Cloudflare build). Run through
// `pnpm deploy:pages`, which builds first. Needs a wrangler login
// (`npx wrangler login`); the project defaults to the site's Pages project.
//
//   CF_PAGES_PROJECT=<name> CF_PAGES_BRANCH=<branch> pnpm deploy:pages

import { spawnSync } from "node:child_process";
import fs from "node:fs";
import path from "node:path";
import { fileURLToPath } from "node:url";

const repoRoot = path.resolve(path.dirname(fileURLToPath(import.meta.url)), "..");
const project = process.env.CF_PAGES_PROJECT || "clerin-learning-modern-unity-shaders";
const distRoot = path.join(repoRoot, "dist");
if (!fs.existsSync(path.join(distRoot, "index.html"))) {
  process.stderr.write("[deploy-pages] dist/index.html is missing. Run `pnpm build` first.\n");
  process.exit(1);
}
const args = ["wrangler", "pages", "deploy", "dist", `--project-name=${project}`];
if (process.env.CF_PAGES_BRANCH) args.push(`--branch=${process.env.CF_PAGES_BRANCH}`);
process.stdout.write(`[deploy-pages] npx ${args.join(" ")}\n`);
const result = spawnSync("npx", args, { cwd: repoRoot, stdio: "inherit", shell: process.platform === "win32" });
process.exit(result.status ?? 1);
