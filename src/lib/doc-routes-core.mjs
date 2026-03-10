import path from "node:path";
import {
  hasSupportedDocSourceExtension,
  normalizeDocSourcePath,
  stripDocSourceExtension,
  toCanonicalDocRelativePath,
} from "./doc-source-path.mjs";

function normalizePathSlashes(input) {
  return normalizeDocSourcePath(input);
}

function trimSlashes(input) {
  return String(input || "").replace(/^\/+/, "").replace(/\/+$/, "");
}

function stripLeadingSlashes(input) {
  return String(input || "").replace(/^\/+/, "");
}

function normalizeRoutePath(routePath) {
  const raw = String(routePath || "").trim();
  if (!raw || raw === "/") return "/";
  const normalized = `/${trimSlashes(raw)}`;
  if (normalized.endsWith("/index")) {
    return `${normalized.slice(0, -"/index".length)}/`;
  }
  return normalized;
}

function routePathToDirectorySegments(routePath) {
  const normalized = normalizeRoutePath(routePath);
  if (normalized === "/") {
    return [];
  }

  if (normalized.endsWith("/")) {
    return trimSlashes(normalized).split("/").filter(Boolean);
  }

  const dirname = path.posix.dirname(normalized);
  if (!dirname || dirname === "/" || dirname === ".") {
    return [];
  }
  return trimSlashes(dirname).split("/").filter(Boolean);
}

function routePathToTargetSegments(routePath) {
  const normalized = normalizeRoutePath(routePath);
  if (normalized === "/") {
    return [];
  }
  return trimSlashes(normalized).split("/").filter(Boolean);
}

function toRelativeRouteHref(fromRoutePath, toRoutePath) {
  const currentDirSegments = routePathToDirectorySegments(fromRoutePath);
  const targetSegments = routePathToTargetSegments(toRoutePath);
  const fromDir = `/${currentDirSegments.join("/")}`;
  const toTarget = `/${targetSegments.join("/")}`;
  let relative = path.posix.relative(fromDir, toTarget);
  if (!relative) {
    relative = ".";
  }

  const normalizedTarget = normalizeRoutePath(toRoutePath);
  if (normalizedTarget === "/" || normalizedTarget.endsWith("/")) {
    if (relative === ".") {
      return "./";
    }
    return relative.endsWith("/") ? relative : `${relative}/`;
  }

  return relative;
}

export function toRoutePath(relativePath) {
  const normalized = stripDocSourceExtension(normalizePathSlashes(relativePath));
  if (normalized.toLowerCase() === "index") {
    return "/";
  }
  if (normalized.toLowerCase().endsWith("/index")) {
    return `/${normalized.slice(0, -"/index".length)}/`;
  }
  return `/${normalized}`;
}

export function routePathToSlug(routePath) {
  if (routePath === "/") {
    return "";
  }

  return trimSlashes(routePath);
}

export function isExternalHref(value) {
  const normalized = String(value || "").trim().toLowerCase();
  return (
    normalized.startsWith("http://") ||
    normalized.startsWith("https://") ||
    normalized.startsWith("//") ||
    normalized.startsWith("mailto:") ||
    normalized.startsWith("tel:")
  );
}

export function rewriteMarkdownHref(href, currentDocRelativePath) {
  const raw = String(href || "").trim();
  if (!raw || raw.startsWith("#") || isExternalHref(raw) || raw.startsWith("javascript:")) {
    return href;
  }

  const hashIndex = raw.indexOf("#");
  const hash = hashIndex >= 0 ? raw.slice(hashIndex) : "";
  const pathPart = hashIndex >= 0 ? raw.slice(0, hashIndex) : raw;

  let candidateRelativePath = "";
  let candidateRoutePath = "";
  let wasBookPrefixed = false;

  if (pathPart.startsWith("/book/")) {
    candidateRelativePath = pathPart.slice("/book/".length);
    wasBookPrefixed = true;
  } else if (pathPart.startsWith("book/")) {
    candidateRelativePath = pathPart.slice("book/".length);
    wasBookPrefixed = true;
  } else if (pathPart.startsWith("/")) {
    if (hasSupportedDocSourceExtension(pathPart)) {
      candidateRoutePath = toRoutePath(pathPart.slice(1));
    } else if (/\.[a-z0-9]+$/i.test(pathPart)) {
      return href;
    } else {
      candidateRoutePath = normalizeRoutePath(pathPart);
    }
  } else if (hasSupportedDocSourceExtension(pathPart)) {
    const baseDir = path.posix.dirname(normalizePathSlashes(currentDocRelativePath));
    candidateRelativePath = toCanonicalDocRelativePath(
      path.posix.normalize(path.posix.join(baseDir, pathPart)),
    );
  } else {
    return href;
  }

  candidateRelativePath = stripLeadingSlashes(candidateRelativePath);
  if (candidateRelativePath.startsWith("..")) {
    return href;
  }

  if (candidateRelativePath) {
    if (hasSupportedDocSourceExtension(candidateRelativePath)) {
      candidateRoutePath = toRoutePath(candidateRelativePath);
    } else if (wasBookPrefixed) {
      if (/\.[a-z0-9]+$/i.test(candidateRelativePath)) {
        return `/${candidateRelativePath}${hash}`;
      }
      candidateRoutePath = normalizeRoutePath(candidateRelativePath);
    } else {
      return href;
    }
  }

  if (!candidateRoutePath) {
    return href;
  }

  const currentRoutePath = toRoutePath(currentDocRelativePath);
  return `${toRelativeRouteHref(currentRoutePath, candidateRoutePath)}${hash}`;
}
