export type WorkspaceImportExtensionCandidate = {
  extension: string;
};

export type WorkspacePromptTexts = {
  fileNamePrompt: string;
  extensionSelectPrompt: (optionLines: string) => string;
  invalidExtensionSelection: (max: number) => string;
  importExtensionPrompt: (summary: string, total: number) => string;
};

type DialogApi = {
  prompt: (message?: string, defaultValue?: string) => string | null;
  alert: (message?: string) => void;
};

function defaultDialogApi(): DialogApi {
  return {
    prompt: window.prompt.bind(window),
    alert: window.alert.bind(window),
  };
}

function defaultPromptTexts(): WorkspacePromptTexts {
  return {
    fileNamePrompt: "File name (without extension)",
    extensionSelectPrompt: (optionLines: string) => `Select extension by number:\n${optionLines}`,
    invalidExtensionSelection: (max: number) =>
      `Invalid extension selection. Enter a number between 1 and ${max}.`,
    importExtensionPrompt: (summary: string, total: number) =>
      `Readable entries: ${total}\nExtensions: ${summary}\nEnter extensions to import (comma).\nExamples: hlsl,hlsli or all`,
  };
}

export function promptWorkspaceFileNameWithExtension(options: {
  defaultFilename?: string;
  supportedExtensions: readonly string[];
  importExtensions: ReadonlySet<string>;
  dialog?: DialogApi;
  texts?: WorkspacePromptTexts;
}): string | null {
  const {
    defaultFilename = "new-file.hlsl",
    supportedExtensions,
    dialog = defaultDialogApi(),
    texts = defaultPromptTexts(),
  } = options;

  const defaultBaseName = String(defaultFilename || "new-file")
    .trim()
    .replace(/\.[A-Za-z0-9_-]+$/, "");
  const stemPrompt = dialog.prompt(texts.fileNamePrompt, defaultBaseName || "new-file");
  if (stemPrompt === null) return null;
  const raw = String(stemPrompt || "").trim();
  if (!raw) return null;

  // Filename input is extension-free; extension is selected only in the next step.
  const stem = raw.replace(/\.[A-Za-z0-9_-]+$/, "").trim();
  if (!stem) return null;

  const extDefault = "hlsl";
  const defaultIndex = Math.max(0, supportedExtensions.indexOf(extDefault));
  const optionLines = supportedExtensions.map((ext, index) => `${index + 1}. .${ext}`).join("\n");
  const extPrompt = dialog.prompt(texts.extensionSelectPrompt(optionLines), String(defaultIndex + 1));
  if (extPrompt === null) return null;

  const pickedIndex = Number.parseInt(String(extPrompt || "").trim(), 10) - 1;
  if (!Number.isFinite(pickedIndex) || pickedIndex < 0 || pickedIndex >= supportedExtensions.length) {
    dialog.alert(texts.invalidExtensionSelection(supportedExtensions.length));
    return null;
  }
  return `${stem}.${supportedExtensions[pickedIndex]}`;
}

// Prompt is intentionally centralized so future UX replacement (modal/select UI)
// only changes this module and not workspace import flow.
export function promptWorkspaceImportExtensions(
  candidates: ReadonlyArray<WorkspaceImportExtensionCandidate>,
  dialog: DialogApi = defaultDialogApi(),
  texts: WorkspacePromptTexts = defaultPromptTexts(),
): Set<string> | null {
  const counts = new Map<string, number>();
  for (const candidate of candidates) {
    const ext = String(candidate.extension || "").toLowerCase().trim();
    if (!ext) continue;
    counts.set(ext, (counts.get(ext) || 0) + 1);
  }
  const available = [...counts.keys()].sort((a, b) => a.localeCompare(b));
  if (available.length === 0) return null;

  const summary = available.map((ext) => `.${ext}(${counts.get(ext) || 0})`).join(", ");
  const input = dialog.prompt(texts.importExtensionPrompt(summary, candidates.length), "all");
  if (input === null) return null;
  const normalized = String(input || "").trim().toLowerCase();
  if (!normalized || normalized === "all" || normalized === "*") {
    return new Set<string>(available);
  }
  const requested = normalized
    .split(",")
    .map((item) => item.trim().replace(/^\./, ""))
    .filter((item) => item.length > 0);
  const selected = new Set<string>();
  for (const ext of requested) {
    if (counts.has(ext)) selected.add(ext);
  }
  return selected.size > 0 ? selected : null;
}
