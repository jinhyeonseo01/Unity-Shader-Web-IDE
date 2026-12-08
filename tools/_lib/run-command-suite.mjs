import { spawnSync } from "node:child_process";
import path from "node:path";

/** Runs the commands in order; stops at the first failure. Prints each step's time. */
export function runCommandSuite({ repoRoot, suiteName, commands }) {
  const started = Date.now();
  for (const command of commands) {
    const label = command.label ?? [command.cmd, ...(command.args || [])].join(" ");
    const stepStarted = Date.now();
    const result = spawnSync(command.cmd, command.args || [], {
      cwd: repoRoot,
      stdio: "inherit",
      shell: false,
    });
    if (result.error) {
      throw result.error;
    }
    if (result.status !== 0) {
      process.stderr.write(`[${suiteName}] failed: ${label}\n`);
      process.exit(result.status || 1);
    }
    process.stdout.write(`[${suiteName}] ok ${label} (${seconds(Date.now() - stepStarted)})\n`);
  }
  process.stdout.write(`[${suiteName}] ok (${commands.length} checks, ${seconds(Date.now() - started)})\n`);
}

const seconds = (ms) => `${(ms / 1000).toFixed(1)}s`;

export function nodeCheck(scriptRelPath, ...args) {
  return {
    cmd: process.execPath,
    args: [path.normalize(scriptRelPath), ...args],
    label: [scriptRelPath, ...args].join(" "),
  };
}

export function pnpmScript(scriptName, ...args) {
  const label = [scriptName, ...args].join(" ");
  if (process.platform === "win32") {
    return {
      cmd: process.env.ComSpec || "cmd.exe",
      args: ["/d", "/s", "/c", `pnpm -s ${label}`],
      label,
    };
  }
  return {
    cmd: "pnpm",
    args: ["-s", scriptName, ...args],
    label,
  };
}
