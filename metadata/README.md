# Metadata App Runtime

Two ways to get this running, same architecture either way:

1. **`metadata-app-runtime-standalone.html`** — open it directly in any browser
   (double-click, or drag into a browser window). No Node, no npm, no install,
   no internet connection needed. React, ReactDOM, and the entire app are
   inlined into that one file. This is the one to reach for if the Next.js
   project below won't run on your machine for any reason (Node version,
   npm/network issues, etc.) — it has zero dependencies on your system beyond
   "a browser exists."
2. **The Next.js project** (everything else in this folder) — the same
   runtime, built properly as a Next.js/TypeScript app with real API routes
   and a small backend, for when you do have Node available and want to read
   or extend the source as a normal app.

The standalone file is a faithful port — same component registry, same
normalizer/diagnostics logic, same sample configs — with the Next.js API
routes replaced by direct in-memory function calls (since a static HTML file
has no server), and Tailwind replaced by a small hand-written stylesheet
embedded in the file (so there's no build step to resolve classes at runtime).
Everything below describes the Next.js version; the standalone file works the
same way from the user's perspective.

## Running the Next.js version


```bash
npm install
npm run dev
# open http://localhost:3000
```

`npm run build && npm run start` also works (the app is fully static + route handlers,
no external services required).

## What you're looking at

The page is a split workbench:

- **Left** — a JSON config editor.
- **Right** — the *live* render of that config, produced by the runtime.
- **Bottom** — a Diagnostics panel listing every issue the runtime recovered from,
  with the exact path in the config and what it did about it.

Three samples are preloaded (top right): a working **Task Tracker** app, an
**"Almost Working"** config full of realistic mistakes (missing fields, unknown
component types, wrong value types, dropped table columns, an array where an object
was expected...), and a config with **broken JSON syntax**. Loading any of them never
crashes the page — that resilience is the actual point of this project, not a side
effect.

Toggle **Inspector** to see a small tag over every rendered node showing its
`type` from the config, so you can see exactly what's backing any piece of the UI.

## Architecture

```
lib/config/
  types.ts        normalized node/page/config types, Diagnostic type, action types
  safe.ts          normalizeProps() + field() — the generic "coerce-or-default-and-log" helper
  normalize.ts     normalizeConfig(): raw JSON -> { config, diagnostics }, never throws
  sampleConfigs.ts example configs (good + two broken variants)

lib/runtime/
  registry.tsx           component registry (the extensibility point)
  registerBuiltins.ts     registers the ~17 built-in component types
  Renderer.tsx            NodeRenderer — recursive renderer, one node at a time
  RuntimeErrorBoundary.tsx per-node error boundary with a "retry this node" action
  FormContext.tsx          connects field components to their owning <Form>
  NavigationContext.tsx    pluggable "navigate" action (preview intercepts it; a real
                            deployment could wire it to next/navigation instead)
  actions.ts               turns declarative action configs into fetch/toast/navigate/refresh
  db.ts                    in-memory "database", generated from config.dataSources

lib/store/        zustand stores: forms, data-source cache, ui (toasts + inspector)
lib/hooks/        useDataSource() — the data-binding hook tables/charts/stats all share

components/runtime/   the actual component library (layout, form, data, primitives, fallback)
components/ui/        editor, diagnostics panel, toaster — the *builder's* own UI, not generated

app/
  page.tsx                       the whole workbench (client component)
  api/runtime/init               seeds the in-memory db from config.dataSources
  api/runtime/[resource]         generated collection endpoint: GET (list) / POST (create)
  api/runtime/[resource]/[id]    generated item endpoint: PUT / PATCH / DELETE
```

### The rendering pipeline

```
raw JSON text
  → JSON.parse                         (can fail → caught, shown as a diagnostic, never thrown)
  → normalizeConfig()                  (can't fail by construction — see below)
  → NormalizedAppConfig { pages, dataSources }
  → NodeRenderer (recursive)           (looks up each node's type in the registry)
  → <Component node renderNode inspect />
```

`normalizeConfig` walks the entire raw tree once, up front, and produces a tree of
`NormalizedNode`s that are *guaranteed* safe to hand to React — every prop has already
been validated and defaulted. The renderer never has to defend against bad data at
render time; it only has to defend against components *throwing*, which is what the
per-node error boundary is for. Two independent safety nets, for two different
failure modes:

| Failure mode | Where it's caught | What happens |
|---|---|---|
| Malformed JSON syntax | `JSON.parse` in `app/page.tsx` | Empty app shell + diagnostic; editor still works |
| Missing/wrong-typed field | `normalizeProps` (per-component shape) | Default value used + diagnostic |
| Unknown `type` | `normalizeNode` registry lookup | Rendered as a dashed "unknown component" card |
| `children` not an array, wrong shape, etc. | `normalizeNode` | Ignored + diagnostic |
| Pathological nesting / huge configs | depth & node-count guards in `normalizeNode` | Subtree truncated + diagnostic |
| A component throws *during render* anyway | `RuntimeErrorBoundary` (per node) | That node shows an error card; siblings keep rendering |

That table is the actual answer to "how do you handle broken configs gracefully" —
it's not one mechanism, it's normalization-before-render plus a render-time boundary,
because those catch different classes of bugs.

### Extensibility: adding a new component type

Three steps, nothing else to touch:

1. Write the component — it receives `{ node, renderNode, inspect }`.
2. Write `normalizeProps(raw, ctx, path)` using the `field()` + `normalizeProps()`
   helpers from `lib/config/safe.ts` (each field gets a zod schema + a default).
3. Call `registerComponent({ type: "my.thing", ... })` once (see
   `lib/runtime/registerBuiltins.ts` for the pattern).

The registry, the renderer, the diagnostics system, and the config normalizer don't
change. See any file in `components/runtime/` for a working example — `Misc.tsx`
(Divider/Alert) is the shortest one to read first.

### State management

Three small zustand stores, each owning one concern:

- **`useFormStore`** — per-form field values/errors/submitting, keyed by `formId`
  (or an auto-generated key). Fields read/write through `FormKeyContext` so they
  don't need to know which form they're in.
- **`useDataStore`** — a tiny client-side cache (5s TTL) for `GET /api/runtime/:resource`,
  shared by every table/stat/chart bound to the same data source, so switching tabs
  doesn't refetch unnecessarily, but `refresh()` (used after a form submit) always
  forces a real fetch.
- **`useUiStore`** — toasts and the inspector toggle.

Local component state (search text, sort column, pagination, open tabs) stays local —
it doesn't need to be global, and keeping it out of the stores keeps re-renders scoped
to the component that actually changed.

### Why Tailwind classes are resolved through lookup maps, not template strings

Tailwind's JIT only generates CSS for class names it can find *literally* in source
files. A config-driven value like `props.columns` can't be turned into
`` `grid-cols-${columns}` `` at runtime and expect the CSS to exist — so every
component that maps a numeric/enum config value to a Tailwind class (`Grid`, `Stack`,
`Divider`, `Button` variants, etc.) does it through a fixed `Record<value, className>`
map defined in source. It's also a second, free validation layer: an out-of-range
value just won't be a key in the map and falls through to the default.

### The backend slice (for context, not the focus of this build)

`lib/runtime/db.ts` is an in-memory store keyed by resource name, generated on demand
from `config.dataSources`. The three route handlers under `app/api/runtime/` are
fully generic — they don't know about "tasks" or any other specific resource, only
about the shape `{ resource, id? }` — so adding a new `dataSources` entry to the JSON
is enough to get a working CRUD API for it. It resets when the server process
restarts; swapping it for a real database wouldn't require any frontend changes,
since everything talks to it through `fetch('/api/runtime/...')`.

## Known limitations (by design, given the scope)

- Pages are switched client-side inside the preview frame rather than mapped to real
  Next.js routes — there's one real route (`/`) hosting the whole workbench. A
  `navigate` action is intercepted by the preview and switches the active tab; in a
  "deploy this generated app for real" scenario, `NavigationContext` is exactly the
  seam where you'd wire in real `next/navigation` routing per page instead.
- The "database" is in-memory and per-process. It's enough to prove the full
  loop (config → API → data → UI) works, not a production data layer.
- Validation is structural/type-level (right field, right type, sane range), not
  business-rule level (e.g. cross-field rules). That's a reasonable place to draw the
  line for a generic runtime — anything more specific belongs in the workflow/action
  layer, not the schema.
