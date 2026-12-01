# Release Notes

Human-facing notes for the current release. For the full history see
[CHANGELOG.md](CHANGELOG.md).

---

## 10xgraph-client 1.1.0-rc.1

The first release candidate of `10xgraph-client` 1.1, the TypeScript client of 10xGraph: open-source,
self-hosted infrastructure for AI applications. The `latest` tag stays on 1.0.0; this candidate is
published under `next`.

```bash
npm install 10xgraph-client@next
```

Node.js 20 or newer. Use the client with `10xgraph-api` 1.1.0rc2 (same `major.minor`).

## What 1.1 brings since 1.0

- **Memory origin and expiry.** `MemoryOrigin` (`user`, `agent`, `tool`, `system`) and
  `TRUSTED_ORIGINS`; `MemoryResult.origin` and `expires_at`. `storeMemory()` and `updateMemory()`
  take `expires_at`, and `searchMemory()` and `listMemories()` take `origins` to filter by who
  wrote a memory.
- **`invoke()` returns `thread_id` and `run_id`** at the top level, the same names as on stream
  events. `meta` is kept.
- **`RetrievalStrategy.TEXT`**, the text search `PgVectorStore` supports.
- **`GraphInfo.is_realtime`**, which the server already sends.
- **`registerToolHandler(name, handler, options)`** takes `validate` and `maxArgsBytes`, like
  `registerTool`.
- **Fixes.** The `deleteFile` JSDoc follows the reach rule, and the missing-WebSocket error says
  Node 22 and later have a global `WebSocket`.
- **Releases are published from CI** with npm trusted publishing and provenance. The GitHub
  release carries an SBOM and a build provenance attestation.

## Verify the package

```bash
npm audit signatures
gh attestation verify 10xgraph-client-1.1.0-rc.1.tgz --repo 10xGraph/10xgraph-client
```

See [CHANGELOG.md](CHANGELOG.md) for every change.
