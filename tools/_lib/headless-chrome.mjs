// Minimal headless Chrome driver over the DevTools protocol (no extra deps).
// Used by tools/capture-help-screenshots.mjs to take the IDE help screenshots.
import { spawn } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";

const CHROME_CANDIDATES = [
  process.env.CHROME_PATH,
  "C:/Program Files/Google/Chrome/Application/chrome.exe",
  "C:/Program Files (x86)/Microsoft/Edge/Application/msedge.exe",
  "/Applications/Google Chrome.app/Contents/MacOS/Google Chrome",
  "/usr/bin/google-chrome",
  "/usr/bin/chromium",
  "/usr/bin/chromium-browser",
].filter(Boolean);

function findChrome() {
  const found = CHROME_CANDIDATES.find((candidate) => fs.existsSync(candidate));
  if (!found) throw new Error("Chrome/Edge not found. Set CHROME_PATH.");
  return found;
}

const sleep = (ms) => new Promise((resolve) => setTimeout(resolve, ms));

export async function launchChrome({ port = 9333 } = {}) {
  const userDataDir = fs.mkdtempSync(path.join(os.tmpdir(), "help-shots-"));
  const child = spawn(
    findChrome(),
    [
      "--headless=new",
      `--remote-debugging-port=${port}`,
      `--user-data-dir=${userDataDir}`,
      "--hide-scrollbars",
      "--no-first-run",
      "--no-default-browser-check",
      "--disable-extensions",
      "--force-color-profile=srgb",
      "about:blank",
    ],
    { stdio: "ignore" },
  );

  let wsUrl = "";
  for (let attempt = 0; attempt < 50 && !wsUrl; attempt += 1) {
    try {
      const response = await fetch(`http://127.0.0.1:${port}/json/version`);
      wsUrl = (await response.json()).webSocketDebuggerUrl;
    } catch {
      await sleep(200);
    }
  }
  if (!wsUrl) {
    child.kill();
    throw new Error("Chrome did not open the debugging port.");
  }

  const ws = new WebSocket(wsUrl);
  await new Promise((resolve, reject) => {
    ws.addEventListener("open", resolve, { once: true });
    ws.addEventListener("error", reject, { once: true });
  });

  let nextId = 1;
  const pending = new Map();
  const listeners = new Set();
  ws.addEventListener("message", (event) => {
    const message = JSON.parse(String(event.data));
    if (message.id && pending.has(message.id)) {
      const { resolve, reject } = pending.get(message.id);
      pending.delete(message.id);
      if (message.error) reject(new Error(`${message.error.message} (${message.error.code})`));
      else resolve(message.result);
      return;
    }
    for (const listener of listeners) listener(message);
  });

  function send(method, params = {}, sessionId = undefined) {
    const id = nextId++;
    ws.send(JSON.stringify({ id, method, params, ...(sessionId ? { sessionId } : {}) }));
    return new Promise((resolve, reject) => pending.set(id, { resolve, reject }));
  }

  return {
    send,
    async close() {
      try {
        await send("Browser.close");
      } catch {
        // already gone
      }
      ws.close();
      child.kill();
      try {
        fs.rmSync(userDataDir, { recursive: true, force: true });
      } catch {
        // Chrome may still hold files for a moment
      }
    },
    /** A page in its own browser context (fresh storage every time). */
    async newPage({ width, height, deviceScaleFactor = 1, mobile = false }) {
      const { browserContextId } = await send("Target.createBrowserContext", { disposeOnDetach: true });
      const { targetId } = await send("Target.createTarget", { url: "about:blank", browserContextId });
      const { sessionId } = await send("Target.attachToTarget", { targetId, flatten: true });
      const call = (method, params) => send(method, params, sessionId);
      await call("Page.enable");
      await call("Runtime.enable");
      await call("Emulation.setDeviceMetricsOverride", { width, height, deviceScaleFactor, mobile });
      if (mobile) {
        await call("Emulation.setTouchEmulationEnabled", { enabled: true, maxTouchPoints: 5 });
      }

      const page = {
        call,
        async goto(url) {
          const loaded = new Promise((resolve) => {
            const listener = (message) => {
              if (message.sessionId === sessionId && message.method === "Page.loadEventFired") {
                listeners.delete(listener);
                resolve();
              }
            };
            listeners.add(listener);
          });
          await call("Page.navigate", { url });
          await Promise.race([loaded, sleep(30000)]);
        },
        async evaluate(expression) {
          const result = await call("Runtime.evaluate", {
            expression,
            awaitPromise: true,
            returnByValue: true,
            userGesture: true,
          });
          if (result.exceptionDetails) {
            throw new Error(`evaluate failed: ${result.exceptionDetails.exception?.description || result.exceptionDetails.text}`);
          }
          return result.result?.value;
        },
        async waitFor(expression, timeoutMs = 20000) {
          const start = Date.now();
          while (Date.now() - start < timeoutMs) {
            if (await page.evaluate(`!!(${expression})`)) return;
            await sleep(150);
          }
          throw new Error(`timed out waiting for: ${expression}`);
        },
        sleep,
        async mouseMove(x, y) {
          await call("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
        },
        async click(x, y) {
          await call("Input.dispatchMouseEvent", { type: "mouseMoved", x, y });
          await call("Input.dispatchMouseEvent", { type: "mousePressed", x, y, button: "left", clickCount: 1 });
          await call("Input.dispatchMouseEvent", { type: "mouseReleased", x, y, button: "left", clickCount: 1 });
        },
        async key(key, code, keyCode, modifiers = 0) {
          await call("Input.dispatchKeyEvent", { type: "keyDown", key, code, windowsVirtualKeyCode: keyCode, modifiers });
          await call("Input.dispatchKeyEvent", { type: "keyUp", key, code, windowsVirtualKeyCode: keyCode, modifiers });
        },
        /** clip: {x, y, width, height} in CSS px, or null for the viewport. */
        async screenshot(file, { clip = null, format = "webp", quality = 86 } = {}) {
          const params = { format, captureBeyondViewport: false };
          if (format !== "png") params.quality = quality;
          if (clip) params.clip = { ...clip, scale: 1 };
          const { data } = await call("Page.captureScreenshot", params);
          fs.mkdirSync(path.dirname(file), { recursive: true });
          fs.writeFileSync(file, Buffer.from(data, "base64"));
          return file;
        },
        async close() {
          await send("Target.closeTarget", { targetId });
          await send("Target.disposeBrowserContext", { browserContextId }).catch(() => {});
        },
      };
      return page;
    },
  };
}
