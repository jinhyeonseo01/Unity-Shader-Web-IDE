import { spawnSync } from "node:child_process";
import path from "node:path";

export function runCommandSuite({ repoRoot, suiteName, commands }) {
  for (const command of commands) {
    const result = spawnSync(command.cmd, command.args || [], {
      cwd: repoRoot,
      stdio: "inherit",
      shell: false,
    });
    if (result.error) {
      throw result.error;
    }
    if (result.status !== 0) {
      process.stderr.write(
        `[${suiteName}] failed: ${[command.cmd, ...(command.args || [])].join(" ")}\n`,
      );
      process.exit(result.status || 1);
    }
  }
  process.stdout.write(`[${suiteName}] ok (${commands.length} checks)\n`);
}

export function nodeCheck(scriptRelPath) {
  return {
    cmd: process.execPath,
    args: [path.normalize(scriptRelPath)],
  };
}

export function pnpmScript(scriptName) {
  if (process.platform === "win32") {
    return {
      cmd: process.env.ComSpec || "cmd.exe",
      args: ["/d", "/s", "/c", `pnpm -s ${scriptName}`],
    };
  }
  return {
    cmd: "pnpm",
    args: ["-s", scriptName],
  };
}
