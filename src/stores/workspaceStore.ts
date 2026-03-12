import { create } from 'zustand'
import type {
  Workspace, WorkspaceMetadata, CanvasNode, CanvasEdge,
  ViewportState, NodeData, NodeKind,
} from '@/types'
import {
  loadWorkspaceList, saveWorkspaceList,
  loadWorkspaceData, saveWorkspaceData,
  deleteWorkspaceData, clearAllData,
} from '@/lib/persistence'
import { dagAutoLayout } from '@/lib/geometry'
import { createNode } from '@/lib/defaults'
import { makeEdgeId, makeNodeId, makeWorkspaceId } from '@/lib/id'
import { PORT_COLORS } from '@/lib/constants'
import { toast } from '@/components/ui/Toast'
import { buildDemoWorkspace, buildGettingStartedWorkspace, buildPromptLabWorkspace } from '@/seeds/demoWorkspace'

// ─────────────────────────────────────────────────────────────────────────────
// History
// ─────────────────────────────────────────────────────────────────────────────

const MAX_HISTORY = 50
interface HistoryEntry { nodes: CanvasNode[]; edges: CanvasEdge[] }

function snapshotHistory(
  history: HistoryEntry[], idx: number,
  nodes: CanvasNode[], edges: CanvasEdge[]
): { history: HistoryEntry[]; idx: number } {
  const next = history.slice(0, idx + 1)
  next.push({ nodes: [...nodes], edges: [...edges] })
  if (next.length > MAX_HISTORY) next.shift()
  return { history: next, idx: Math.min(next.length - 1, MAX_HISTORY - 1) }
}

// ─────────────────────────────────────────────────────────────────────────────
// B-04: Debounced persist
// ─────────────────────────────────────────────────────────────────────────────

let persistTimer: ReturnType<typeof setTimeout> | null = null
function schedulePersist(fn: () => void, delay = 350): void {
  if (persistTimer !== null) clearTimeout(persistTimer)
  persistTimer = setTimeout(() => { persistTimer = null; fn() }, delay)
}

// ─────────────────────────────────────────────────────────────────────────────
// Snap to grid
// ─────────────────────────────────────────────────────────────────────────────

const GRID_SIZE = 8
export function snapVal(v: number, snap: boolean): number {
  return snap ? Math.round(v / GRID_SIZE) * GRID_SIZE : v
}
export function snapPos(x: number, y: number, snap: boolean) {
  return { x: snapVal(x, snap), y: snapVal(y, snap) }
}

// ─────────────────────────────────────────────────────────────────────────────
// Store Shape
// ─────────────────────────────────────────────────────────────────────────────

interface WorkspaceStoreState {
  workspaceList:    WorkspaceMetadata[]
  activeWorkspace:  Workspace | null
  nodes:            CanvasNode[]
  edges:            CanvasEdge[]
  viewport:         ViewportState
  selectedNodeIds:  Set<string>
  inspectorNodeId:  string | null
  history:          HistoryEntry[]
  historyIdx:       number
  showMinimap:      boolean
  snapToGrid:       boolean
  saveStatus:       'saved' | 'saving' | 'unsaved'
  clipboard:        CanvasNode[]
}

interface WorkspaceStoreActions {
  initFromStorage:              () => void
  openWorkspace:                (id: string) => void
  closeWorkspace:               () => void
  createWorkspace:              (name: string, description: string, color: string) => Workspace
  createWorkspaceFromTemplate:  (partial: Pick<Workspace, 'nodes' | 'edges'>, meta: Omit<WorkspaceMetadata, 'id' | 'createdAt' | 'updatedAt' | 'nodeCount' | 'edgeCount'>) => Workspace
  deleteWorkspace:              (id: string) => void
  resetToDemo:                  () => void

  addNode:             (kind: NodeKind, x: number, y: number) => CanvasNode
  updateNodePosition:  (id: string, x: number, y: number) => void
  updateNodeData:      (id: string, data: Partial<NodeData>) => void
  updateNodeSize:      (id: string, width: number, height: number) => void
  deleteNode:          (id: string) => void
  duplicateNode:       (id: string) => CanvasNode | null
  updateManyPositions: (positions: Record<string, { x: number; y: number }>) => void
  toggleNodeLock:      (id: string) => void
  toggleNodeCollapse:  (id: string) => void

  addEdge:    (from: string, fromPort: string, to: string, toPort: string, fromPortType: string) => void
  deleteEdge: (id: string) => void

  selectNode:     (id: string, additive: boolean) => void
  selectMany:     (ids: string[]) => void
  clearSelection: () => void
  selectAll:      () => void

  setInspectorNode: (id: string | null) => void
  setViewport:      (viewport: ViewportState) => void

  pushHistory: () => void
  undo:        () => void
  redo:        () => void

  autoLayout:          () => void
  importWorkspaceData: (nodes: CanvasNode[], edges: CanvasEdge[]) => void
  persistActiveWorkspace: () => void

  copySelected:    () => void
  pasteClipboard:  () => void

  toggleSnapToGrid: () => void
  setShowMinimap:   (v: boolean) => void
  setSaveStatus:    (s: 'saved' | 'saving' | 'unsaved') => void
}

type WorkspaceStore = WorkspaceStoreState & WorkspaceStoreActions

// ─────────────────────────────────────────────────────────────────────────────
// Store
// ─────────────────────────────────────────────────────────────────────────────

export const useWorkspaceStore = create<WorkspaceStore>((set, get) => ({

  workspaceList:   [],
  activeWorkspace: null,
  nodes:           [],
  edges:           [],
  viewport:        { pan: { x: 80, y: 80 }, zoom: 0.85 },
  selectedNodeIds: new Set(),
  inspectorNodeId: null,
  history:         [],
  historyIdx:      -1,
  showMinimap:     true,
  snapToGrid:      false,
  saveStatus:      'saved' as const,
  clipboard:       [],

  // ── Init ─────────────────────────────────────────────────────────────────
  initFromStorage: () => {
    const list = loadWorkspaceList()
    if (list.length === 0) {
      const gs = buildGettingStartedWorkspace()
      const demo = buildDemoWorkspace()
      const lab  = buildPromptLabWorkspace()
      const toMeta = (ws: typeof demo): WorkspaceMetadata => ({
        id: ws.id, name: ws.name, description: ws.description, color: ws.color,
        createdAt: ws.createdAt, updatedAt: ws.updatedAt,
        nodeCount: ws.nodes.length, edgeCount: ws.edges.length,
      })
      const seedList = [toMeta(gs), toMeta(demo), toMeta(lab)]
      saveWorkspaceList(seedList)
      saveWorkspaceData(gs.id, gs.nodes, gs.edges)
      saveWorkspaceData(demo.id, demo.nodes, demo.edges)
      saveWorkspaceData(lab.id, lab.nodes, lab.edges)
      set({ workspaceList: seedList })
    } else {
      set({ workspaceList: list })
    }
  },

  openWorkspace: (id) => {
    const meta = get().workspaceList.find((ws) => ws.id === id)
    if (!meta) return
    const saved = loadWorkspaceData(id)
    const workspace: Workspace = { ...meta, nodes: saved?.nodes ?? [], edges: saved?.edges ?? [] }
    set({
      activeWorkspace: workspace,
      nodes: workspace.nodes, edges: workspace.edges,
      selectedNodeIds: new Set(), inspectorNodeId: null,
      history: [{ nodes: [...workspace.nodes], edges: [...workspace.edges] }], historyIdx: 0,
      viewport: { pan: { x: 80, y: 80 }, zoom: 0.85 },
    })
  },

  closeWorkspace: () => {
    get().persistActiveWorkspace()
    set({ activeWorkspace: null, nodes: [], edges: [], selectedNodeIds: new Set(), inspectorNodeId: null })
  },

  createWorkspace: (name, description, color) => {
    const now = new Date().toISOString()
    const ws: Workspace = { id: makeWorkspaceId(), name, description, color, createdAt: now, updatedAt: now, nodes: [], edges: [] }
    const meta: WorkspaceMetadata = { ...ws, nodeCount: 0, edgeCount: 0 }
    const list = [...get().workspaceList, meta]
    saveWorkspaceList(list); saveWorkspaceData(ws.id, [], [])
    set({ workspaceList: list })
    return ws
  },

  createWorkspaceFromTemplate: (partial, templateMeta) => {
    const now = new Date().toISOString()
    const ws: Workspace = { id: makeWorkspaceId(), ...templateMeta, createdAt: now, updatedAt: now, nodes: partial.nodes, edges: partial.edges }
    const meta: WorkspaceMetadata = { id: ws.id, name: ws.name, description: ws.description, color: ws.color, createdAt: ws.createdAt, updatedAt: ws.updatedAt, nodeCount: ws.nodes.length, edgeCount: ws.edges.length }
    const list = [...get().workspaceList, meta]
    saveWorkspaceList(list); saveWorkspaceData(ws.id, ws.nodes, ws.edges)
    set({ workspaceList: list })
    return ws
  },

  deleteWorkspace: (id) => {
    deleteWorkspaceData(id)
    const list = get().workspaceList.filter((ws) => ws.id !== id)
    saveWorkspaceList(list)
    set({ workspaceList: list })
    toast('Workspace deleted', 'info')
  },

  resetToDemo: () => {
    clearAllData()
    const gs = buildGettingStartedWorkspace(); const demo = buildDemoWorkspace(); const lab = buildPromptLabWorkspace()
    const toMeta = (ws: typeof demo): WorkspaceMetadata => ({ id: ws.id, name: ws.name, description: ws.description, color: ws.color, createdAt: ws.createdAt, updatedAt: ws.updatedAt, nodeCount: ws.nodes.length, edgeCount: ws.edges.length })
    const seedList = [toMeta(gs), toMeta(demo), toMeta(lab)]
    saveWorkspaceList(seedList); saveWorkspaceData(gs.id, gs.nodes, gs.edges); saveWorkspaceData(demo.id, demo.nodes, demo.edges); saveWorkspaceData(lab.id, lab.nodes, lab.edges)
    set({ workspaceList: seedList, activeWorkspace: null, nodes: [], edges: [] })
  },

  // ── Nodes ─────────────────────────────────────────────────────────────────
  addNode: (kind, x, y) => {
    const { snapToGrid } = get()
    const snapped = snapPos(x, y, snapToGrid)
    const node: CanvasNode = { ...createNode(kind, snapped.x, snapped.y), _animateIn: true }
    set((s) => ({ nodes: [...s.nodes, node], selectedNodeIds: new Set([node.id]), inspectorNodeId: node.id }))
    get().pushHistory(); get().persistActiveWorkspace()
    return node
  },

  updateNodePosition: (id, x, y) => {
    set((s) => ({ nodes: s.nodes.map((n) => (n.id === id ? { ...n, x, y } : n)) }))
  },

  // B-07: called on mouseUp — commit positions after drag
  updateManyPositions: (positions) => {
    set((s) => ({
      nodes: s.nodes.map((n) =>
        positions[n.id] ? { ...n, x: positions[n.id].x, y: positions[n.id].y } : n
      ),
    }))
  },

  updateNodeData: (id, data) => {
    set((s) => ({
      nodes: s.nodes.map((n) =>
        n.id === id ? { ...n, data: { ...n.data, ...data } as NodeData } : n
      ),
    }))
    get().pushHistory()
    schedulePersist(() => get().persistActiveWorkspace())
  },

  updateNodeSize: (id, width, height) => {
    set((s) => ({ nodes: s.nodes.map((n) => (n.id === id ? { ...n, width, height } : n)) }))
    get().pushHistory()
  },

  deleteNode: (id) => {
    set((s) => {
      const selectedNodeIds = new Set(s.selectedNodeIds); selectedNodeIds.delete(id)
      return {
        nodes: s.nodes.filter((n) => n.id !== id),
        edges: s.edges.filter((e) => e.from !== id && e.to !== id),
        selectedNodeIds,
        inspectorNodeId: s.inspectorNodeId === id ? null : s.inspectorNodeId,
      }
    })
    get().pushHistory(); get().persistActiveWorkspace()
  },

  duplicateNode: (id) => {
    const node = get().nodes.find((n) => n.id === id)
    if (!node) return null
    const copy: CanvasNode = { ...node, id: makeNodeId(), x: node.x + 32, y: node.y + 32, _animateIn: true }
    set((s) => ({ nodes: [...s.nodes, copy], selectedNodeIds: new Set([copy.id]), inspectorNodeId: copy.id }))
    get().pushHistory()
    return copy
  },

  toggleNodeLock: (id) => {
    set((s) => ({ nodes: s.nodes.map((n) => (n.id === id ? { ...n, locked: !n.locked } : n)) }))
    get().persistActiveWorkspace()
  },

  toggleNodeCollapse: (id) => {
    set((s) => ({ nodes: s.nodes.map((n) => (n.id === id ? { ...n, collapsed: !n.collapsed } : n)) }))
    get().persistActiveWorkspace()
  },

  // ── Copy / Paste ──────────────────────────────────────────────────────────
  copySelected: () => {
    const { nodes, selectedNodeIds } = get()
    const copied = nodes.filter((n) => selectedNodeIds.has(n.id))
    if (copied.length === 0) return
    set({ clipboard: copied })
    toast(`Copied ${copied.length} node${copied.length > 1 ? 's' : ''}`, 'info')
  },

  pasteClipboard: () => {
    const { clipboard, snapToGrid } = get()
    if (clipboard.length === 0) return
    const idMap: Record<string, string> = {}
    clipboard.forEach((n) => { idMap[n.id] = makeNodeId() })
    const pasted: CanvasNode[] = clipboard.map((n) => {
      const snapped = snapPos(n.x + 40, n.y + 40, snapToGrid)
      return { ...n, id: idMap[n.id], x: snapped.x, y: snapped.y, _animateIn: true, locked: false }
    })
    set((s) => ({
      nodes: [...s.nodes, ...pasted],
      selectedNodeIds: new Set(pasted.map((n) => n.id)),
      inspectorNodeId: pasted.length === 1 ? pasted[0].id : null,
    }))
    get().pushHistory(); get().persistActiveWorkspace()
    toast(`Pasted ${pasted.length} node${pasted.length > 1 ? 's' : ''}`, 'info')
  },

  // ── Edges ─────────────────────────────────────────────────────────────────
  addEdge: (from, fromPort, to, toPort, fromPortType) => {
    const { edges, nodes } = get()
    if (edges.some((e) => e.from === from && e.fromPort === fromPort && e.to === to && e.toPort === toPort)) return
    // B-03: prevent second edge targeting same named input port
    if (toPort !== '' && edges.some((e) => e.to === to && e.toPort === toPort)) {
      toast('That input port is already connected. Disconnect the existing edge first.', 'warning')
      return
    }
    if (!nodes.find((n) => n.id === to)) return
    const color = PORT_COLORS[fromPortType as keyof typeof PORT_COLORS] ?? PORT_COLORS.any
    const edge: CanvasEdge = { id: makeEdgeId(), from, fromPort, to, toPort, color, label: '' }
    set((s) => ({ edges: [...s.edges, edge] }))
    get().pushHistory(); get().persistActiveWorkspace()
  },

  deleteEdge: (id) => {
    set((s) => ({ edges: s.edges.filter((e) => e.id !== id) }))
    get().pushHistory(); get().persistActiveWorkspace()
  },

  // ── Selection ─────────────────────────────────────────────────────────────
  selectNode: (id, additive) => {
    set((s) => {
      if (additive) {
        const next = new Set(s.selectedNodeIds)
        next.has(id) ? next.delete(id) : next.add(id)
        return { selectedNodeIds: next, inspectorNodeId: next.size === 1 ? [...next][0] : null }
      }
      return { selectedNodeIds: new Set([id]), inspectorNodeId: id }
    })
  },

  selectMany:     (ids) => set({ selectedNodeIds: new Set(ids), inspectorNodeId: ids.length === 1 ? ids[0] : null }),
  clearSelection: () => set({ selectedNodeIds: new Set(), inspectorNodeId: null }),
  selectAll:      () => { const ids = get().nodes.map((n) => n.id); set({ selectedNodeIds: new Set(ids), inspectorNodeId: null }) },

  setInspectorNode: (id) => set({ inspectorNodeId: id }),
  setViewport:      (viewport) => set({ viewport }),

  // ── History ───────────────────────────────────────────────────────────────
  pushHistory: () => {
    const { nodes, edges, history, historyIdx } = get()
    const { history: next, idx } = snapshotHistory(history, historyIdx, nodes, edges)
    set({ history: next, historyIdx: idx })
  },

  undo: () => {
    const { history, historyIdx } = get()
    if (historyIdx <= 0) return
    const snap = history[historyIdx - 1]
    set({ nodes: snap.nodes, edges: snap.edges, historyIdx: historyIdx - 1 })
  },

  redo: () => {
    const { history, historyIdx } = get()
    if (historyIdx >= history.length - 1) return
    const snap = history[historyIdx + 1]
    set({ nodes: snap.nodes, edges: snap.edges, historyIdx: historyIdx + 1 })
  },

  // ── Auto layout ───────────────────────────────────────────────────────────
  autoLayout: () => {
    const { nodes, edges } = get()
    const laid = dagAutoLayout(nodes, edges)
    set({ nodes: laid }); get().pushHistory()
  },

  importWorkspaceData: (nodes, edges) => {
    set({ nodes, edges, selectedNodeIds: new Set(), inspectorNodeId: null })
    get().pushHistory(); get().persistActiveWorkspace()
  },

  persistActiveWorkspace: () => {
    const { activeWorkspace, nodes, edges, workspaceList } = get()
    if (!activeWorkspace) return
    set({ saveStatus: 'saving' })
    const dataOk = saveWorkspaceData(activeWorkspace.id, nodes, edges)
    if (!dataOk) {
      set({ saveStatus: 'unsaved' })
      return  // toast was already shown by saveWorkspaceData
    }
    const updatedAt = new Date().toISOString()
    const updatedList = workspaceList.map((ws) =>
      ws.id === activeWorkspace.id
        ? { ...ws, updatedAt, nodeCount: nodes.length, edgeCount: edges.length }
        : ws
    )
    const indexOk = saveWorkspaceList(updatedList)
    if (indexOk) {
      set({ workspaceList: updatedList, saveStatus: 'saved' })
    } else {
      set({ saveStatus: 'unsaved' })
    }
  },

  toggleSnapToGrid: () => {
    set((s) => {
      const snap = !s.snapToGrid
      toast(snap ? 'Snap to grid ON  (8px)' : 'Snap to grid OFF', 'info')
      return { snapToGrid: snap }
    })
  },

  setShowMinimap: (v) => set({ showMinimap: v }),
  setSaveStatus:  (s) => set({ saveStatus: s }),
}))
