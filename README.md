# DANVERSE-SYSTEM

> **Local-first Visual AI Workflow & Prompt Design Canvas**  
> Design, compose, and export AI prompt pipelines — entirely on your machine. No cloud, no account, no internet required.

---

## What it is

DANVERSE is a node-based canvas for designing AI prompt workflows visually. Think of it as a scratchpad for your thinking — where prompts, logic, references, and outputs connect into structured pipelines you can compile and export.

Everything lives in your browser's localStorage. No data ever leaves your machine.

---

## Quick start

```bash
npm install
npm run dev         # Vite dev server → http://localhost:5173
npm run build       # Production build → dist/
npm run test        # Vitest unit tests
npm run electron    # Run as Electron desktop app
```

---

## Node types

| Type | Icon | Purpose |
|------|------|---------|
| **Prompt** | ✦ | AI instruction or structured prompt |
| **Note** | ◈ | Annotation, constraint, or documentation |
| **Input** | ⊳ | Entry point — variables, context, data |
| **Output** | ⊲ | Collection point and final sink |
| **Logic** | ◎ | Transform, merge, route, or filter |
| **Reference** | ⬡ | Source material, URL, or citation |
| **Image** | ▣ | Image asset with optional AI prompt |
| **Group** | ▤ | Visual container for related nodes |

---

## Keyboard shortcuts

| Key | Action |
|-----|--------|
| `F` | Fit all nodes to view |
| `⌘K` | Command palette — quick node insert |
| `⌘⇧F` | Global node search |
| `⌘Z / ⌘⇧Z` | Undo / Redo |
| `⌘A` | Select all nodes |
| `⌘D` | Duplicate selection |
| `⌘C / ⌘V` | Copy / Paste nodes |
| `Delete` | Delete selected nodes |
| `G` | Toggle snap-to-grid (8px) |
| `?` | Keyboard shortcuts reference |
| `Double-click header` | Collapse / expand node |
| `⊡ / ⊠ button` | Lock / unlock node position |

---

## Features

### Canvas
- **Infinite pan** — middle mouse, Alt+drag, or trackpad
- **Smooth zoom** — scroll wheel, pinch-to-zoom
- **Animated edges** — flowing dash animation shows data direction
- **Box selection** — drag on empty canvas to select multiple nodes
- **Snap-to-grid** — 8px grid for clean alignment (toggle with `G`)

### Nodes
- **Collapse** — double-click any node header to hide the body (still connected)
- **Lock** — pin a node's position to prevent accidental moves
- **Inline edit** — double-click node body to edit content in-place
- **Entrance animation** — newly added nodes animate in with a spring

### Workflow tools
- **Auto-layout** — DAG-based layout that repositions nodes + groups cleanly
- **Compile** — topological compile in text / Markdown / JSON format
- **Download** — export compiled output as `.md`, `.txt`, or `.json`
- **Export / Import** — save and load workspaces as `.danverse.json`

### Home screen
- **Workspace search** — filter by name or description
- **Sort** — by last updated, created, name, or node count
- **9 templates** — ready-made workflow graphs to start from

### Data & storage
- Per-workspace localStorage keys (`danverse_v1_ws:<id>`)
- Automatic migration from legacy single-key format
- 4 MB size warning per workspace (non-blocking)
- 80-step undo/redo history per session

---

## Architecture

```
src/
  app/            App root + router
  components/ui/  Shared UI primitives (Modal, Toast, Tooltip, Tag…)
  features/
    canvas/       CanvasView, edges, toolbar, modals
    inspector/    Right-panel property editor
    nodes/        FlowNode, GroupNode, Port
    templates/    9 built-in workspace templates
    workspace/    Home screen, workspace cards
  lib/
    compiler.ts   Topological graph compiler
    geometry.ts   Port positions, bezier paths, DAG layout
    persistence.ts localStorage save/load/migrate
    constants.ts  Design tokens, node definitions
    defaults.ts   Default node factory
    id.ts         Nanoid-based ID generators
    __tests__/    Vitest unit tests
  seeds/          Demo workspace data
  stores/         Zustand workspace store
  types/          Core TypeScript types
```

---

## Tech stack

- **React 18** — UI
- **Zustand** — state management
- **Vite** — dev server + bundler
- **TypeScript** — strict mode
- **Electron** (optional) — desktop wrapper
- **Vitest** — unit tests
- **nanoid** — ID generation
- **clsx** — conditional class names

---

## Bug fixes applied (v1.2)

| ID | Severity | Fix |
|----|----------|-----|
| B-01 | HIGH | `selBox` stale closure in canvas drag selection |
| B-02 | HIGH | `portPosition` returns valid midpoint for empty `toPort` |
| B-03 | HIGH | Multiple edges to the same named input port now rejected |
| B-04 | MEDIUM | `persistActiveWorkspace` debounced at 350ms |
| B-05 | MEDIUM | Per-workspace localStorage keys with legacy migration |
| B-06 | MEDIUM | DAG auto-layout now repositions Group/Frame nodes |
| B-07 | MEDIUM | Drag uses position ref; Zustand updated only on mouseUp |
| B-08 | LOW | Tailwind/PostCSS removed (was configured but unused) |
| B-09 | LOW | FileReader closure uses `altTextRef` to avoid stale capture |
| B-10 | LOW | `sanitiseLabel()` escapes user text before SVG embedding |
| B-11 | INFO | 19 Vitest unit tests added for geometry + persistence |

---

## License

Private / proprietary. All rights reserved.
