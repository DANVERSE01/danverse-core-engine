# DANVERSE-SYSTEM — Architecture Guide

> v1.4 | Local-first Visual AI Workflow Studio

---

## 1. Core Design Principles

| Principle | Implementation |
|---|---|
| **Local-first** | All state, compute, and persistence on-device. Zero cloud calls during workflow design. |
| **Type-safe** | TypeScript strict mode throughout. Discriminated unions for all node types — compiler catches all missing cases. |
| **Performance** | B-07 dragOverlay pattern: no Zustand writes during drag. Single commit on mouseUp. |
| **Single store** | All canvas state in one Zustand store. No local component state for business data. No prop drilling. |

---

## 2. State Architecture

```
workspaceStore (Zustand)
├── workspaceList:   WorkspaceMetadata[]   — list for HomeView
├── activeWorkspace: Workspace | null      — currently open workspace
├── nodes:           CanvasNode[]          — all nodes on canvas
├── edges:           CanvasEdge[]          — all connections
├── viewport:        ViewportState         — pan + zoom
├── selectedNodeIds: Set<string>           — selection state
├── inspectorNodeId: string | null         — inspector focus
├── history:         HistoryEntry[]        — undo/redo stack (cap: 50)
├── historyIdx:      number
├── clipboard:       CanvasNode[]          — copy/paste buffer
├── saveStatus:      'saved'|'saving'|'unsaved'
├── showMinimap:     boolean
└── snapToGrid:      boolean
```

**Key pattern:** `schedulePersist(() => get().persistActiveWorkspace())` — always calls `get()` inside the timeout callback, never captures a stale closure. Debounced 350ms.

---

## 3. Type System

The `NodeData` type is a **discriminated union** with a required `kind` field:

```typescript
type NodeData =
  | { kind: 'prompt';    title: string; content: string; tags: string[] }
  | { kind: 'trigger';   ...; triggerType: 'manual'|'schedule'|'webhook'|'event' }
  | { kind: 'condition'; ...; expression: string; trueBranch: string; falseBranch: string }
  | { kind: 'loop';      ...; iterateOver: string; itemVar: string; maxIterations: number }
  | { kind: 'variable';  ...; variableName: string; defaultValue: string; scope: 'flow'|'workspace' }
  // ... 11 total kinds
```

**Adding a new node kind requires updating in this order:**
1. `NodeKind` union in `src/types/index.ts`
2. New `XxxNodeData` interface in `src/types/index.ts`
3. `NodeData` union in `src/types/index.ts`
4. `NODE_DEFINITIONS` record in `src/lib/constants.ts`
5. `makeDefaultNodeData()` switch in `src/lib/defaults.ts`
6. `XxxExtras` component in `src/features/inspector/InspectorPanel.tsx`
7. `renderExtras()` switch in `InspectorPanel.tsx`
8. n8n type mapping in `src/lib/export.ts`
9. `AUTOMATION_KINDS` or `LOGIC_KINDS` in `src/features/canvas/NodePalette.tsx`

TypeScript strict mode will surface any missed step at compile time.

---

## 4. Canvas Rendering Architecture

```
CanvasView
├── SVG Layer (z-index 1)   — edges, connection line, selection box
│   └── pointer-events: none  (hit areas are separate transparent paths)
├── Transform Layer (z-index 2)
│   ├── GroupNode[]         — rendered first (behind flow nodes)
│   └── FlowNode[]          — node DOM elements
└── Overlay Layer (z-index 3+)
    ├── Minimap
    ├── ContextMenu
    └── Modals (Compile, Intelligence, Search, Shortcuts, CommandPalette)
```

**Drag performance (B-07):**
- During drag: positions stored in `dragOverlay` React state (local, no Zustand write)
- `FlowNode` renders `dragOverlay[node.id] ?? node` position
- On mouseUp: single `updateManyPositions()` call commits final positions to Zustand

---

## 5. Intelligence Engine

`src/lib/intelligence.ts` is a **pure graph computation module** — no UI dependencies, fully testable.

```
Input: CanvasNode[] + CanvasEdge[]
         ↓
1. Build adjacency lists
2. Kahn's topological sort → detect cycles
3. Longest path via DP on topo order
4. BFS reachability from entry nodes (Input/Trigger)
5. Connected component analysis
6. Per-node flag generation (7 flag types)
7. Graph-level pattern detection (7 pattern types)
8. Composite score (100 − deductions, clamped 0–100)
         ↓
Output: FlowIntelligence { score, grade, nodeIntelligence, patterns, stats }
```

**Scoring:** critical −25, high −15, medium −8, low −3 per graph pattern. Per-node: critical −10, high −6, medium −3, low −1.

---

## 6. Persistence Layer

```
Key schema:
  danverse_v1:index          → WorkspaceMetadata[]   (workspace list)
  danverse_v1:ws_{id}:nodes  → CanvasNode[]          (per-workspace)
  danverse_v1:ws_{id}:edges  → CanvasEdge[]          (per-workspace)

Guards:
  - Per-key write refusal at 5 MB (TextEncoder byte count)
  - Warning toast at 4 MB
  - Global quota check via navigator.storage.estimate() every 30s
  - QuotaExceededError caught → toast + return false
  - All failures propagate to saveStatus: 'unsaved'
```

---

## 7. Export Pipeline

Three export functions in `src/lib/export.ts`:

| Function | Output | Key format |
|---|---|---|
| `exportAsN8nJSON()` | `.workflow.json` | n8n importable workflow with UUID node IDs, deduplicated names |
| `exportAsOpenAITools()` | `.openai-tools.json` | OpenAI function-calling array with `required[]` and `additionalProperties: false` |
| `exportAsMCPManifest()` | `.mcp-manifest.json` | MCP protocol `2024-11-05` with `serverInfo` + `capabilities` |

All functions: wrapped in `try/catch`, toast on failure, toast on success.

---

## 8. File Map

```
src/
├── app/
│   └── App.tsx                 — root with CanvasErrorBoundary
├── components/ui/              — design system primitives
│   ├── Divider, IconBtn, Modal, Tag, TextBtn, Toast, Tooltip
├── features/
│   ├── canvas/
│   │   ├── CanvasView.tsx      — main canvas (gestures, viewport, edge SVG)
│   │   ├── CommandPalette.tsx
│   │   ├── CompileModal.tsx
│   │   ├── ContextMenu.tsx
│   │   ├── IntelligencePanel.tsx
│   │   ├── Minimap.tsx
│   │   ├── NodePalette.tsx     — expandable palette with search
│   │   ├── SearchModal.tsx
│   │   └── ShortcutsModal.tsx
│   ├── inspector/
│   │   └── InspectorPanel.tsx  — node config panel, all extras components
│   ├── nodes/
│   │   ├── FlowNode.tsx        — node card with ARIA, edit mode
│   │   ├── GroupNode.tsx
│   │   └── Port.tsx
│   ├── templates/
│   │   ├── TemplatesView.tsx   — gallery with preview modal
│   │   └── templates.ts        — 15 templates (9 creative + 6 automation)
│   └── workspace/
│       ├── CreateWorkspaceModal.tsx
│       ├── HomeView.tsx        — workspace list + first-run welcome banner
│       └── WorkspaceCard.tsx
├── lib/
│   ├── __tests__/              — vitest test suites
│   │   ├── setup.ts            — mock localStorage, crypto, storage API
│   │   ├── intelligence.test.ts
│   │   ├── export.test.ts
│   │   ├── compiler.test.ts
│   │   ├── workspaceStore.test.ts
│   │   ├── geometry.test.ts
│   │   └── persistence.test.ts
│   ├── compiler.ts             — BFS topological workflow compiler
│   ├── connectorCatalog.ts     — 68+ service registry
│   ├── constants.ts            — THEME, NODE_DEFINITIONS (14 kinds), PORT_COLORS
│   ├── defaults.ts             — makeDefaultNodeData(), createNode()
│   ├── export.ts               — n8n / OpenAI / MCP exporters
│   ├── geometry.ts             — portPosition, bezierPath, dagAutoLayout
│   ├── id.ts                   — nanoid generators
│   ├── intelligence.ts         — graph analysis engine
│   ├── persistence.ts          — localStorage R/W with quota guards
│   └── workflowCategories.ts
├── seeds/
│   └── demoWorkspace.ts        — 3 seed workspaces (GettingStarted, Demo, PromptLab)
├── stores/
│   └── workspaceStore.ts       — Zustand store (all canvas state)
├── styles/
│   └── global.css
└── types/
    └── index.ts                — all TypeScript types (14 NodeKind, NodeData union)
```
