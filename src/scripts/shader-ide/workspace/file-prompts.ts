export type WorkspaceImportExtensionCandidate = {
  extension: string;
};

export type WorkspaceFileTemplateCandidate = {
  templateId: string;
  extension: string;
  defaultFilename: string;
  label: string;
  description?: string;
};

export type WorkspaceDialogTone = "default" | "danger";

export type WorkspaceDialogSelectOption = {
  value: string;
  label: string;
  description?: string;
};

export type WorkspaceDialogInputRequest = {
  title: string;
  description?: string;
  defaultValue?: string;
  placeholder?: string;
  submitLabel: string;
  cancelLabel: string;
  tone?: WorkspaceDialogTone;
  allowBackdropCancel?: boolean;
  validate?: (value: string) => string | null;
};

export type WorkspaceDialogSelectRequest = {
  title: string;
  description?: string;
  options: readonly WorkspaceDialogSelectOption[];
  defaultValue?: string | readonly string[];
  multiple?: boolean;
  submitLabel: string;
  cancelLabel: string;
  tone?: WorkspaceDialogTone;
  allowBackdropCancel?: boolean;
  validate?: (value: string | string[]) => string | null;
};

export type WorkspaceDialogConfirmRequest = {
  title: string;
  description?: string;
  submitLabel: string;
  cancelLabel: string;
  tone?: WorkspaceDialogTone;
  allowBackdropCancel?: boolean;
};

export type WorkspaceDialogAlertRequest = {
  title: string;
  description?: string;
  submitLabel: string;
  tone?: WorkspaceDialogTone;
  allowBackdropCancel?: boolean;
};

export type WorkspaceDialogApi = {
  openInput: (request: WorkspaceDialogInputRequest) => Promise<string | null>;
  openSelect: (request: WorkspaceDialogSelectRequest) => Promise<string | string[] | null>;
  openConfirm: (request: WorkspaceDialogConfirmRequest) => Promise<boolean>;
  openAlert: (request: WorkspaceDialogAlertRequest) => Promise<void>;
};

export type WorkspacePromptTexts = {
  fileNamePrompt: string;
  fileTemplateSelectTitle: string;
  fileTemplateSelectDescription: string;
  invalidFileTemplateSelection: (max: number) => string;
  importExtensionTitle: string;
  importExtensionPrompt: (summary: string, total: number) => string;
  actionCreate: string;
  actionChoose: string;
  actionImport: string;
  actionCancel: string;
  actionOk: string;
  validationRequired: string;
  importSelectionRequired: string;
};

export type PartialWorkspacePromptTexts = Partial<WorkspacePromptTexts>;

function defaultPromptTexts(): WorkspacePromptTexts {
  return {
    fileNamePrompt: "File name (without extension)",
    fileTemplateSelectTitle: "Choose file template",
    fileTemplateSelectDescription: "Select the starter template for the new workspace file.",
    invalidFileTemplateSelection: (max: number) =>
      `Invalid file template selection. Choose one of the ${max} available templates.`,
    importExtensionTitle: "Choose extensions to import",
    importExtensionPrompt: (summary: string, total: number) =>
      `Readable entries: ${total}\nExtensions: ${summary}`,
    actionCreate: "Create",
    actionChoose: "Choose",
    actionImport: "Import",
    actionCancel: "Cancel",
    actionOk: "OK",
    validationRequired: "Enter a value to continue.",
    importSelectionRequired: "Select at least one extension to import.",
  };
}

function resolvePromptTexts(texts?: PartialWorkspacePromptTexts): WorkspacePromptTexts {
  return {
    ...defaultPromptTexts(),
    ...(texts || {}),
  };
}

function requireDialogApi(dialog?: WorkspaceDialogApi): WorkspaceDialogApi {
  if (dialog) return dialog;
  throw new Error("Workspace dialog API is not configured.");
}

function normalizeTrimmedValue(value: string): string {
  return String(value || "").trim();
}

export async function showWorkspaceAlert(
  options: {
    title: string;
    description?: string;
    submitLabel?: string;
    tone?: WorkspaceDialogTone;
    allowBackdropCancel?: boolean;
    dialog?: WorkspaceDialogApi;
    texts?: PartialWorkspacePromptTexts;
  },
): Promise<void> {
  const texts = resolvePromptTexts(options.texts);
  await requireDialogApi(options.dialog).openAlert({
    title: options.title,
    description: options.description,
    submitLabel: options.submitLabel || texts.actionOk,
    tone: options.tone || "default",
    allowBackdropCancel: options.allowBackdropCancel,
  });
}

export async function confirmWorkspaceDanger(
  options: {
    title: string;
    description?: string;
    submitLabel: string;
    cancelLabel?: string;
    dialog?: WorkspaceDialogApi;
    allowBackdropCancel?: boolean;
    texts?: PartialWorkspacePromptTexts;
  },
): Promise<boolean> {
  const texts = resolvePromptTexts(options.texts);
  return requireDialogApi(options.dialog).openConfirm({
    title: options.title,
    description: options.description,
    submitLabel: options.submitLabel,
    cancelLabel: options.cancelLabel || texts.actionCancel,
    tone: "danger",
    allowBackdropCancel: options.allowBackdropCancel ?? true,
  });
}

export async function promptWorkspaceTextInput(
  options: {
    title: string;
    description?: string;
    defaultValue?: string;
    placeholder?: string;
    submitLabel: string;
    cancelLabel?: string;
    allowBackdropCancel?: boolean;
    dialog?: WorkspaceDialogApi;
    texts?: PartialWorkspacePromptTexts;
    validate?: (value: string) => string | null;
  },
): Promise<string | null> {
  const texts = resolvePromptTexts(options.texts);
  const value = await requireDialogApi(options.dialog).openInput({
    title: options.title,
    description: options.description,
    defaultValue: options.defaultValue,
    placeholder: options.placeholder,
    submitLabel: options.submitLabel,
    cancelLabel: options.cancelLabel || texts.actionCancel,
    allowBackdropCancel: options.allowBackdropCancel ?? false,
    validate: options.validate,
  });
  if (value === null) return null;
  const normalized = normalizeTrimmedValue(value);
  return normalized ? normalized : null;
}

export async function promptWorkspaceFileNameWithTemplate(options: {
  defaultTemplateId?: string;
  templates: readonly WorkspaceFileTemplateCandidate[];
  dialog?: WorkspaceDialogApi;
  texts?: PartialWorkspacePromptTexts;
}): Promise<{ fileName: string; templateId: string } | null> {
  const {
    defaultTemplateId,
    templates,
    dialog,
    texts: partialTexts,
  } = options;
  const texts = resolvePromptTexts(partialTexts);
  const dialogApi = requireDialogApi(dialog);

  if (templates.length === 0) return null;

  const selectedTemplateId = await dialogApi.openSelect({
    title: texts.fileTemplateSelectTitle,
    description: texts.fileTemplateSelectDescription,
    options: templates.map((template) => ({
      value: template.templateId,
      label: template.label,
      description: template.description,
    })),
    defaultValue: defaultTemplateId || templates[0]?.templateId || "",
    submitLabel: texts.actionChoose,
    cancelLabel: texts.actionCancel,
    allowBackdropCancel: false,
    validate: (value) => {
      const selected = typeof value === "string"
        ? templates.some((template) => template.templateId === value)
        : false;
      return selected
        ? null
        : texts.invalidFileTemplateSelection(templates.length);
    },
  });
  if (selectedTemplateId === null || typeof selectedTemplateId !== "string") return null;

  const selectedTemplate = templates.find((template) => template.templateId === selectedTemplateId);
  if (!selectedTemplate) return null;

  const defaultBaseName = String(selectedTemplate.defaultFilename || "new-file")
    .trim()
    .replace(/\.[A-Za-z0-9_-]+$/, "");
  const stem = await promptWorkspaceTextInput({
    title: texts.fileNamePrompt,
    defaultValue: defaultBaseName || "new-file",
    submitLabel: texts.actionCreate,
    cancelLabel: texts.actionCancel,
    dialog: dialogApi,
    texts,
    validate: (value) => {
      const raw = normalizeTrimmedValue(value);
      const normalized = raw.replace(/\.[A-Za-z0-9_-]+$/, "").trim();
      return normalized ? null : texts.validationRequired;
    },
  });
  if (stem === null) return null;

  return {
    fileName: `${stem.replace(/\.[A-Za-z0-9_-]+$/, "").trim()}.${selectedTemplate.extension}`,
    templateId: selectedTemplate.templateId,
  };
}

// Prompt is intentionally centralized so future UX replacement (modal/select UI)
// only changes this module and not workspace import flow.
export async function promptWorkspaceImportExtensions(
  candidates: ReadonlyArray<WorkspaceImportExtensionCandidate>,
  dialog?: WorkspaceDialogApi,
  partialTexts: PartialWorkspacePromptTexts = defaultPromptTexts(),
): Promise<Set<string> | null> {
  const texts = resolvePromptTexts(partialTexts);
  const dialogApi = requireDialogApi(dialog);
  const counts = new Map<string, number>();
  for (const candidate of candidates) {
    const ext = String(candidate.extension || "").toLowerCase().trim();
    if (!ext) continue;
    counts.set(ext, (counts.get(ext) || 0) + 1);
  }
  const available = [...counts.keys()].sort((a, b) => a.localeCompare(b));
  if (available.length === 0) return null;

  const summary = available.map((ext) => `.${ext}(${counts.get(ext) || 0})`).join(", ");
  const selected = await dialogApi.openSelect({
    title: texts.importExtensionTitle,
    description: texts.importExtensionPrompt(summary, candidates.length),
    options: available.map((ext) => ({
      value: ext,
      label: `.${ext}`,
      description: `${counts.get(ext) || 0}`,
    })),
    defaultValue: [...available],
    multiple: true,
    submitLabel: texts.actionImport,
    cancelLabel: texts.actionCancel,
    allowBackdropCancel: true,
    validate: (value) => {
      const selections = Array.isArray(value) ? value : [];
      return selections.length > 0 ? null : texts.importSelectionRequired;
    },
  });
  if (!Array.isArray(selected) || selected.length === 0) return null;
  return new Set<string>(selected);
}
