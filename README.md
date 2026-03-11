# lxmf-openrpc-explorer

`lxmf-openrpc-explorer` is a standalone desktop-first React application for browsing an LXMF-compatible OpenRPC document, generating starter JSON-RPC requests, executing them against a browser-safe endpoint, and inspecting structured responses.

The first version is intentionally simple in presentation and focused on maintainable architecture:
- method browsing and search
- request editing and execution
- response inspection
- schema reference display
- persistent local history and settings

## Requirements

- Node.js 20+ recommended
- npm 10+ recommended

## Install

```bash
npm install
```

## Run Locally

```bash
npm run dev
```

The Vite dev server starts on `http://localhost:5173` by default.

## Build

```bash
npm run build
```

To preview the production bundle locally:

```bash
npm run preview
```

## Default Configuration

The app assumes these defaults:

- OpenRPC spec URL: `/openrpc.json`
- JSON-RPC endpoint URL: `/rpc/json`

You can change both from the in-app settings dialog. These values are persisted in browser storage, along with the last selected method, request drafts, and recent request history.

## Backend Expectations

This frontend does not provide backend or proxy code. It expects a backend that:

- serves an OpenRPC document over HTTP
- exposes a browser-safe JSON-RPC endpoint
- supports normal `fetch` requests from the browser

For `reticulumd` or another compatible backend, the intended setup is:

1. Serve or proxy the OpenRPC document at `/openrpc.json` or another configured URL.
2. Expose the JSON-RPC endpoint at `/rpc/json` or another configured URL.
3. Ensure the endpoint is reachable by the browser in your deployment environment.

If your backend lives on another origin, handle CORS and any reverse-proxy concerns outside this app.

## Main Architectural Boundaries

The codebase is split by responsibility so the request/response workflow can evolve without rewriting the foundations.

- [`src/lib/openrpc/`](/Users/tommy/Documents/TAK/lxmf-openrpc-explorer/src/lib/openrpc)
  OpenRPC parsing, local `$ref` resolution, spec loading, and request template generation.
- [`src/lib/rpc/`](/Users/tommy/Documents/TAK/lxmf-openrpc-explorer/src/lib/rpc)
  JSON-RPC transport logic using the browser `fetch` API.
- [`src/store/`](/Users/tommy/Documents/TAK/lxmf-openrpc-explorer/src/store)
  Lightweight Zustand app state, including persisted settings, drafts, and history.
- [`src/features/`](/Users/tommy/Documents/TAK/lxmf-openrpc-explorer/src/features)
  Feature-oriented UI modules for method browsing, editing requests, viewing responses, schema inspection, history, and settings.
- [`src/types/`](/Users/tommy/Documents/TAK/lxmf-openrpc-explorer/src/types)
  Shared TypeScript types for the OpenRPC subset and JSON-RPC payloads used by the app.

## Project Structure

```text
src/
  components/
  features/
    history/
    method-browser/
    request-editor/
    response-viewer/
    schema-panel/
    settings/
  lib/
    openrpc/
    rpc/
  store/
  styles/
  types/
```

## How the App Works

1. The app loads the configured OpenRPC spec URL.
2. It builds a searchable in-memory method index from the spec’s `methods` array.
3. When you select a method, it generates a starter JSON-RPC request template from the method definition and parameter schemas.
4. You can edit that JSON directly in the request editor.
5. Running the request sends the JSON to the configured RPC endpoint with `fetch`.
6. The formatted response is shown beside the editor.
7. Recent requests are stored locally for quick replay.

## Notes For Future Iteration

The current implementation is designed to make these additions straightforward later:

- richer schema rendering beyond raw JSON
- per-method examples and saved collections
- request validation before execution
- better handling for advanced OpenRPC/OpenAPI schema constructs
- multiple endpoint profiles or workspace presets
