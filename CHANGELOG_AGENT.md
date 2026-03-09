# CHANGELOG_AGENT

## 2026-03-10

- Implemented LS cancellation/stale-response coalescing for interactive IntelliSense reads:
  - added protocol-level `cancelRequest`
  - added client request-key generations plus typed cancellation handling
  - wired Monaco cancellation tokens/stale guards into completion, hover, definition, references, signature help, and semantic tokens
  - added worker `RequestControl` checkpoints for interactive resolver/query-engine flow
- Updated the runtime IntelliSense spec to record interactive request cancellation/stale-drop invariants.
- Reviewed the `completion`, `definition`, and `diagnostics` IntelliSense flows against the canonical specs and current worker/runtime code.
- Added detailed backlog items for:
  - LS request cancellation / stale-response coalescing
  - diagnostics scheduling and incremental caching
  - shared request-context refactoring across resolver flows
- Audited the site's search/indexing structure after a report of weak Google exposure for exact site-name/description queries.
- Added detailed SEO backlog items for:
  - sitemap/canonical/indexability alignment across locale variants
  - docs HTML hierarchy and heading cleanup so page-unique content leads the DOM
  - longer-horizon index policy / search visibility observability work

## 2026-03-09

- Reorganized canonical documentation into `docs/specs/**`.
- Reclassified operational workflow guidance under `docs/runbooks/**`.
- Replaced `AGENTS.md` with a concise entrypoint and preserved detailed rules in `AGENT_RULES.md`.
- Bootstrapped root continuity files: `CURRENT_PLAN.md`, `TODOS.md`, `CHANGELOG_AGENT.md`, and `DECISIONS.md`.
- Converted historical spec paths under root, `tools/**`, and `src/scripts/**` into compatibility pointers.
