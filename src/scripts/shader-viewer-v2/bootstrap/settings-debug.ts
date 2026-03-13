import {
  DISABLE_PERSISTED_PREPROCESS_CACHE_DEBUG_STORAGE_KEY,
  DISABLE_SYMBOL_CACHE_DEBUG_STORAGE_KEY,
  PREPROCESS_SNAPSHOT_VERIFY_DEBUG_STORAGE_KEY,
} from "./constants";
import { isRuntimeTraceEnabled } from "../runtime-trace";

function readStoredBoolean(storageKey: string, fallback = false): boolean {
  try {
    const raw = String(window.localStorage.getItem(storageKey) || "").trim().toLowerCase();
    return raw === "1" || raw === "true" || raw === "on" || raw === "yes"
      ? true
      : raw === "0" || raw === "false" || raw === "off" || raw === "no"
      ? false
      : fallback;
  } catch {
    return fallback;
  }
}

function writeStoredBoolean(storageKey: string, enabled: boolean): void {
  try {
    window.localStorage.setItem(storageKey, enabled ? "1" : "0");
  } catch {
    // Ignore storage failures; current runtime state still updates.
  }
}

export function resolveRuntimeTraceEnabled(): boolean {
  return isRuntimeTraceEnabled();
}

export function resolveDisableSymbolCacheEnabled(): boolean {
  return readStoredBoolean(DISABLE_SYMBOL_CACHE_DEBUG_STORAGE_KEY, false);
}

export function persistDisableSymbolCacheEnabled(enabled: boolean): void {
  writeStoredBoolean(DISABLE_SYMBOL_CACHE_DEBUG_STORAGE_KEY, enabled);
}

export function resolveDisablePersistedPreprocessCacheEnabled(): boolean {
  return readStoredBoolean(DISABLE_PERSISTED_PREPROCESS_CACHE_DEBUG_STORAGE_KEY, false);
}

export function persistDisablePersistedPreprocessCacheEnabled(enabled: boolean): void {
  writeStoredBoolean(DISABLE_PERSISTED_PREPROCESS_CACHE_DEBUG_STORAGE_KEY, enabled);
}

export function resolvePreprocessSnapshotVerifyDebugEnabled(): boolean {
  return readStoredBoolean(PREPROCESS_SNAPSHOT_VERIFY_DEBUG_STORAGE_KEY, false);
}
