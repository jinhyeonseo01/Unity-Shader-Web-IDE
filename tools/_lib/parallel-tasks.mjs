// Runs independent tasks of one script in child processes and returns their
// results in task order, so the output does not depend on scheduling.
//
//   // parent
//   const results = await runTasksInWorkers(import.meta.url, tasks, { shared });
//   // child (same script, started by the parent)
//   if (isTaskWorker()) serveTasks(async (task, shared) => result);
//
// Children are processes, not worker threads: analysis is allocation-heavy,
// and worker threads in one process slowed each other down (per-task time
// grew with the thread count, 3x at 16 threads). Processes do not share a heap
// or V8's platform threads. Children inherit the parent's `execArgv`
// (`--import ts-register`, heap size) and argv.
//
// Children take the next task when they finish one (dynamic balancing). Give
// the biggest tasks first so a long task does not end up last.
//   TASK_THREADS=<n>  number of children (default: cores - 2, at most 16)
//   TASK_TIMING=1     print wall/busy time and the slowest tasks

import { fork } from "node:child_process";
import os from "node:os";
import { fileURLToPath } from "node:url";

const WORKER_ENV = "PARALLEL_TASK_WORKER";

export const defaultThreadCount = () => {
  const fromEnv = Number(process.env.TASK_THREADS);
  if (Number.isInteger(fromEnv) && fromEnv > 0) return fromEnv;
  return Math.max(1, Math.min(os.availableParallelism() - 2, 16));
};

/**
 * Parent: runs `tasks` in children started from `scriptUrl`; resolves to the
 * results in task order. With `onResult(result, index)`, each result is
 * handed over in task order as soon as the ones before it are in, and not kept
 * (for large results); the promise then resolves to an empty array.
 */
export function runTasksInWorkers(scriptUrl, tasks, { shared = null, threads = defaultThreadCount(), onResult = null } = {}) {
  const results = new Array(tasks.length);
  let cursor = 0; // next index to hand to onResult
  const count = Math.min(threads, tasks.length);
  if (count === 0) return Promise.resolve(results);
  const sentAt = new Array(tasks.length);
  const timing = process.env.TASK_TIMING ? [] : null;
  const started = Date.now();
  let next = 0;
  let done = 0;
  return new Promise((resolve, reject) => {
    const children = [];
    let failed = false;
    const fail = (error) => {
      if (failed) return;
      failed = true;
      for (const c of children) c.kill();
      reject(error);
    };
    const feed = (child) => {
      if (next < tasks.length) {
        const index = next++;
        sentAt[index] = Date.now();
        child.send({ index, task: tasks[index] });
      } else {
        child.send({ stop: true });
      }
    };
    for (let i = 0; i < count; i += 1) {
      const child = fork(fileURLToPath(scriptUrl), process.argv.slice(2), {
        execArgv: process.execArgv,
        env: { ...process.env, [WORKER_ENV]: "1" },
        serialization: "advanced",
        stdio: ["ignore", "inherit", "inherit", "ipc"],
      });
      children.push(child);
      child.on("message", (message) => {
        if (message.ready) {
          child.send({ shared });
          return feed(child);
        }
        const { index, result, error } = message;
        if (error) return fail(new Error(`task ${index}: ${error}`));
        results[index] = result;
        timing?.push([Date.now() - sentAt[index], index, sentAt[index] - started]);
        done += 1;
        if (onResult) {
          try {
            for (; cursor < tasks.length && cursor in results; cursor += 1) {
              onResult(results[cursor], cursor);
              delete results[cursor];
            }
          } catch (error) {
            return fail(error);
          }
        }
        feed(child);
        if (done === tasks.length) {
          if (timing) {
            const busy = timing.reduce((n, [ms]) => n + ms, 0);
            process.stderr.write(`[parallel-tasks] ${tasks.length} tasks, ${count} workers, wall ${Date.now() - started}ms, busy ${busy}ms; slowest [ms, task, startedAt]: ${JSON.stringify(timing.sort((a, b) => b[0] - a[0]).slice(0, 8))}\n`);
          }
          resolve(onResult ? [] : results);
        }
      });
      child.on("error", fail);
      child.on("exit", (code) => {
        if (code !== 0 && done < tasks.length) fail(new Error(`worker exited with code ${code}`));
      });
    }
  });
}

/** True in a child started by runTasksInWorkers. */
export const isTaskWorker = () => process.env[WORKER_ENV] === "1";

/**
 * Child: answers each task with `handler(task, shared)` until told to stop,
 * then exits (so a script may wait on a promise that never settles after it).
 */
export function serveTasks(handler) {
  let shared = null;
  let gotShared = false;
  process.on("message", async (message) => {
    if (!gotShared) {
      shared = message.shared;
      gotShared = true;
      return;
    }
    if (message.stop) {
      process.exit(0);
    }
    try {
      process.send({ index: message.index, result: await handler(message.task, shared) });
    } catch (error) {
      process.send({ index: message.index, error: error?.stack ?? String(error) });
    }
  });
  process.send({ ready: true });
}
