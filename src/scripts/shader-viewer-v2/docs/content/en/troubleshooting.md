# Troubleshooting FAQ

## 1) I see "Symbol load failed"

Symptoms:
- Toolbar shows symbol load failure badge
- Cross-file IntelliSense feels limited

Actions:
1. Click toolbar `Retry`
2. Check whether Index/Graph become available
3. Reload page and retry if needed

Note:
- Loader already uses bounded retries and cache fallback for transient failures.

## 2) Highlighting looks weaker than expected

Possible causes:
- Symbol hydration still running or failed
- Heavy preprocessor context (`#if`, `#ifdef`, `defined(...)`)
- Token is in comment/string context

Actions:
1. Confirm symbol status badge
2. Reopen file or move cursor context and re-check
3. Validate include/macro context in Workspaces

## 3) F12 works, but token color is still not promoted

Why:
- Definition and semantic token promotion use related but not identical checks.
- If call/binding context is incomplete, semantic promotion can stay conservative.

Actions:
1. Ensure symbols are fully hydrated
2. Check if token is in inactive preprocessor branch
3. Simplify call structure in Workspaces and re-check

## 4) I cannot edit in Workspaces

Check:
- Mode selector is `Edit`
- Current file is a workspace file (not built-in read-only file)

Action:
- Use `Localize To Workspace` for built-in files before editing.

## 5) Shared link does not reproduce expected state

Possible causes:
- URL got truncated or encoding was altered
- Browser policy limits for long URLs

Actions:
1. Re-share original full URL
2. Use ZIP export/import when link payload is too large

## 6) Graph/Index item opens wrong or unexpected location

Check:
- Target file exists in current manifest
- Locale route is consistent (`/ide` vs `/en/ide`)

Actions:
1. Retry from the same locale route
2. Open target file first from Files panel, then run jump again
