# Contributing to DANVERSE-SYSTEM

## Quick Start

```bash
git clone <repo-url>
cd DANVERSE-SYSTEM
npm install
npm run dev          # Vite dev server on http://localhost:5173
```

## Development Commands

```bash
npm run dev          # Start Electron + Vite hot-reload
npm run test         # Run vitest unit tests
npm run test:watch   # Tests in watch mode
npm run coverage     # Test coverage report
npm run typecheck    # tsc --noEmit strict check
npm run lint         # ESLint
npm run build        # Production Vite build
npm run build:electron  # Full Electron package
```

## Adding a New Node Type — Checklist

1. **`src/types/index.ts`** — Add `'newkind'` to `NodeKind`, write `NewKindNodeData` interface, add to `NodeData` union
2. **`src/lib/constants.ts`** — Add entry to `NODE_DEFINITIONS` with `label, description, color, glow, icon, inputs, outputs`
3. **`src/lib/defaults.ts`** — Add `case 'newkind': return { kind, ...base, ...defaults }` to `makeDefaultNodeData()`
4. **`src/features/inspector/InspectorPanel.tsx`** — Create `NewKindExtras` component and add to `renderExtras()` switch
5. **`src/lib/export.ts`** — Add n8n type mapping in `kindToN8nType()` and optional param extraction
6. **`src/features/canvas/NodePalette.tsx`** — Add to appropriate group array (`LOGIC_KINDS`, `AUTOMATION_KINDS`, or core)
7. **Write tests** — Add coverage in `src/lib/__tests__/intelligence.test.ts` and `export.test.ts`

TypeScript strict mode will surface any missed step at compile time.

## Code Standards

- **No `any` except explicit casts** — always prefer type narrowing
- **Discriminate on `kind`** not `type` inside `NodeData` callbacks
- **No local component state for business data** — everything goes in Zustand
- **No direct `localStorage` calls outside `persistence.ts`**
- **All new async operations need `try/catch` + toast**

## Testing Standards

- Minimum **60% line coverage** enforced by vitest thresholds
- Every new graph pattern in `intelligence.ts` needs a `describe` block in `intelligence.test.ts`
- Every new export format change needs a fixture test in `export.test.ts`
- Use `src/lib/__tests__/setup.ts` mocks — do not mock localStorage inline

## Commit Format

```
type(scope): description

feat(nodes): add condition node with true/false branching
fix(export): deduplicate n8n node names in connections map
test(intelligence): add agent_chain pattern coverage
docs(arch): update ARCHITECTURE.md file map
```

## Pull Request Rules

- All CI checks must pass (typecheck + lint + test + build)
- Coverage must not drop below 60%
- New node types must include inspector extras + export mapping + test
- UI changes need before/after screenshots in PR description

## Project Structure

See [ARCHITECTURE.md](./ARCHITECTURE.md) for full system map and design decisions.
