type MonacoApi = any;

declare global {
  interface Window {
    require?: {
      config: (config: unknown) => void;
      (deps: string[], callback: () => void): void;
    };
    MonacoEnvironment?: {
      getWorkerUrl?: () => string;
    };
    monaco?: MonacoApi;
  }
}

const MONACO_VERSION = "0.52.2";
const MONACO_BASE = `https://cdn.jsdelivr.net/npm/monaco-editor@${MONACO_VERSION}/min/vs`;
const MONACO_LOADER = `${MONACO_BASE}/loader.js`;

let monacoPromise: Promise<MonacoApi> | null = null;

function injectScript(src: string): Promise<void> {
  return new Promise((resolve, reject) => {
    const existing = document.querySelector<HTMLScriptElement>(`script[data-monaco-src="${src}"]`);
    if (existing) {
      if (existing.dataset.loaded === "1") {
        resolve();
        return;
      }
      existing.addEventListener("load", () => resolve(), { once: true });
      existing.addEventListener("error", () => reject(new Error(`failed to load script: ${src}`)), {
        once: true,
      });
      return;
    }

    const script = document.createElement("script");
    script.src = src;
    script.async = true;
    script.dataset.monacoSrc = src;
    script.addEventListener(
      "load",
      () => {
        script.dataset.loaded = "1";
        resolve();
      },
      { once: true },
    );
    script.addEventListener(
      "error",
      () => reject(new Error(`failed to load script: ${src}`)),
      { once: true },
    );
    document.head.appendChild(script);
  });
}

export async function loadMonacoFromCdn(): Promise<MonacoApi> {
  if (window.monaco) {
    return window.monaco;
  }

  if (monacoPromise) {
    return monacoPromise;
  }

  monacoPromise = (async () => {
    await injectScript(MONACO_LOADER);

    if (!window.require) {
      throw new Error("Monaco AMD loader not available");
    }

    window.MonacoEnvironment = {
      getWorkerUrl: () => {
        const workerSource = `self.MonacoEnvironment={baseUrl:'${MONACO_BASE}/'};importScripts('${MONACO_BASE}/base/worker/workerMain.js');`;
        return `data:text/javascript;charset=utf-8,${encodeURIComponent(workerSource)}`;
      },
    };

    window.require.config({
      paths: { vs: MONACO_BASE },
      "vs/nls": { availableLanguages: { "*": "en" } },
    });

    await new Promise<void>((resolve, reject) => {
      window.require?.(["vs/editor/editor.main"], () => resolve());
      window.setTimeout(() => {
        if (!window.monaco) {
          reject(new Error("Monaco load timeout"));
        }
      }, 10000);
    });

    if (!window.monaco) {
      throw new Error("Monaco failed to initialize");
    }

    return window.monaco;
  })();

  return monacoPromise;
}
