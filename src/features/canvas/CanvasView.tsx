import {
  useRef, useEffect, useState, useCallback, memo,
  type MouseEvent as ReactMouseEvent, type ChangeEvent,
} from 'react'
import type {
  CanvasNode, CanvasEdge, ActiveGesture, ConnectionDrag,
  SelectionBox, ContextMenuState, PortDataType, ViewportState, NodeKind,
} from '@/types'
import { NODE_DEFINITIONS, THEME, CANVAS } from '@/lib/constants'
import {
  portPosition, bezierPath, bezierMidpoint, canPortsConnect,
  clamp, calculateFitView,
} from '@/lib/geometry'
import { FlowNode }        from '@/features/nodes/FlowNode'
import { GroupNode }       from '@/features/nodes/GroupNode'
import { Minimap }         from './Minimap'
import { ContextMenu }     from './ContextMenu'
import { NodePalette }     from './NodePalette'
import { CommandPalette }  from './CommandPalette'
import { SearchModal }     from './SearchModal'
import { InspectorPanel }  from '@/features/inspector/InspectorPanel'
import { useWorkspaceStore, snapPos } from '@/stores/workspaceStore'
import { TextBtn }  from '@/components/ui/TextBtn'
import { IconBtn }  from '@/components/ui/IconBtn'
import { Divider }  from '@/components/ui/Divider'
import { Tooltip }  from '@/components/ui/Tooltip'
import { CompileModal }       from './CompileModal'
import { IntelligencePanel } from './IntelligencePanel'
import { ShortcutsModal } from './ShortcutsModal'
import { exportWorkspaceToJSON, parseImportedJSON } from '@/lib/persistence'

// ─────────────────────────────────────────────────────────────────────────────


// ── Memoized edge component — prevents full re-render on unrelated state changes ──
interface CanvasEdgeProps {
  edge: import('@/types').CanvasEdge
  pathD: string
  edgeColor: string
  isHov: boolean
  mid: { x: number; y: number }
  onMouseEnter: () => void
  onMouseLeave: () => void
  onDelete: () => void
}

const CanvasEdgeMemo = memo(function CanvasEdgeSvg({
  edge, pathD, edgeColor, isHov, mid, onMouseEnter, onMouseLeave, onDelete,
}: CanvasEdgeProps) {
  const dashLen = 8, dashGap = 12, totalDash = dashLen + dashGap
  return (
    <g style={{ pointerEvents: 'all' }}>
      <path d={pathD} stroke="transparent" strokeWidth={14} fill="none"
        onMouseEnter={onMouseEnter} onMouseLeave={onMouseLeave}
        onClick={onDelete} style={{ cursor: 'pointer' }} />
      <path d={pathD} stroke={edgeColor} strokeWidth={isHov ? 2 : 1.5} fill="none"
        opacity={isHov ? 0.9 : 0.45}
        filter={isHov ? 'url(#edge-glow)' : 'none'}
        style={{ pointerEvents: 'none' }} />
      <path d={pathD} stroke={edgeColor} strokeWidth={isHov ? 1.5 : 1} fill="none"
        strokeDasharray={`${dashLen} ${dashGap}`}
        opacity={isHov ? 0.9 : 0.55}
        className={isHov ? 'edge-animated' : 'edge-animated-slow'}
        style={{ strokeDashoffset: totalDash, pointerEvents: 'none' }} />
      {edge.label && (
        <text x={mid.x} y={mid.y - 6} textAnchor="middle" fill="rgba(240,242,248,0.28)"
          fontSize={9} fontFamily="'DM Mono', monospace" style={{ pointerEvents: 'none' }}>
          {edge.label}
        </text>
      )}
      {isHov && (
        <>
          <circle cx={mid.x} cy={mid.y} r={9} fill="rgba(10,14,26,0.95)"
            stroke="#ff4757" strokeWidth={1} style={{ pointerEvents: 'none' }} />
          <text x={mid.x} y={mid.y + 3.5} textAnchor="middle" fill="#ff4757"
            fontSize={8} fontFamily="monospace" style={{ pointerEvents: 'none' }}>✕</text>
        </>
      )}
    </g>
  )
}, (prev: CanvasEdgeProps, next: CanvasEdgeProps) =>
  prev.pathD === next.pathD &&
  prev.edgeColor === next.edgeColor &&
  prev.isHov === next.isHov &&
  prev.edge.label === next.edge.label
)

export function CanvasView() {
  const canvasRef = useRef<HTMLDivElement>(null)
  const importRef = useRef<HTMLInputElement>(null)

  // ── Store ──────────────────────────────────────────────────────────────────
  const {
    activeWorkspace, nodes, edges, viewport, selectedNodeIds, inspectorNodeId,
    showMinimap, saveStatus, snapToGrid,
    setViewport, addNode, updateNodeData, updateNodeSize,
    deleteNode, duplicateNode, selectNode, selectMany, clearSelection, selectAll,
    undo, redo, autoLayout, importWorkspaceData, persistActiveWorkspace,
    closeWorkspace, pushHistory, updateManyPositions, addEdge, deleteEdge,
    copySelected, pasteClipboard, toggleSnapToGrid,
  } = useWorkspaceStore()

  // ── Perf-safe refs ─────────────────────────────────────────────────────────
  const nodesRef    = useRef<CanvasNode[]>(nodes)
  const edgesRef    = useRef<CanvasEdge[]>(edges)
  const viewportRef = useRef<ViewportState>(viewport)
  const selectedRef = useRef<Set<string>>(selectedNodeIds)
  const snapGridRef = useRef<boolean>(snapToGrid)

  useEffect(() => { nodesRef.current    = nodes          }, [nodes])
  useEffect(() => { edgesRef.current    = edges          }, [edges])
  useEffect(() => { viewportRef.current = viewport       }, [viewport])
  useEffect(() => { selectedRef.current = selectedNodeIds }, [selectedNodeIds])
  useEffect(() => { snapGridRef.current = snapToGrid      }, [snapToGrid])

  const gestureRef       = useRef<ActiveGesture | null>(null)
  const connRef          = useRef<ConnectionDrag | null>(null)
  // B-01: selBox ref avoids stale closure in onUp
  const selBoxRef        = useRef<SelectionBox | null>(null)
  // B-07: accumulate drag positions in ref, commit on mouseUp
  const dragPositionsRef = useRef<Record<string, { x: number; y: number }>>({})

  const [connLine,           setConnLine]           = useState<{ x1: number; y1: number; x2: number; y2: number } | null>(null)
  const [selBox,             setSelBox]             = useState<SelectionBox | null>(null)
  const [ctxMenu,            setCtxMenu]            = useState<ContextMenuState | null>(null)
  const [hovEdge,            setHovEdge]            = useState<string | null>(null)
  const [canvSize,           setCanvSize]           = useState({ w: 800, h: 600 })
  const [cursor,             setCursor]             = useState<string>('grab')
  const [showCompile,        setShowCompile]        = useState(false)
  const [showShortcuts,      setShowShortcuts]      = useState(false)
  const [showCommandPalette, setShowCommandPalette] = useState(false)
  const [showSearch,         setShowSearch]         = useState(false)
  // ping animation: set of nodeIds recently jumped-to
  const [pingNodes,          setPingNodes]          = useState<Set<string>>(new Set())
  // L1 B-07: dragOverlay holds live positions during drag — avoids writing to store 60x/sec
  const [dragOverlay,        setDragOverlay]        = useState<Record<string, {x:number;y:number}>>({})
  // L6: Intelligence panel
  const [showIntelligence,   setShowIntelligence]   = useState(false)

  const inspectedNode = inspectorNodeId ? nodes.find((n) => n.id === inspectorNodeId) ?? null : null

  // ── Fit view ───────────────────────────────────────────────────────────────
  const fitView = useCallback(() => {
    if (!canvasRef.current) return
    const r = canvasRef.current.getBoundingClientRect()
    const result = calculateFitView(nodesRef.current, r.width, r.height)
    if (result) setViewport(result)
  }, [setViewport])

  useEffect(() => {
    const t = setTimeout(fitView, 150)
    return () => clearTimeout(t)
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [])

  // ── Add from palette ───────────────────────────────────────────────────────
  const handleAddFromPalette = useCallback((kind: NodeKind) => {
    const r = canvasRef.current?.getBoundingClientRect()
    const { pan, zoom } = viewportRef.current
    const def = NODE_DEFINITIONS[kind]
    const x = r ? (r.width  / 2 - pan.x) / zoom - (def.defaultWidth  / 2) : 200
    const y = r ? (r.height / 2 - pan.y) / zoom - 60 : 200
    addNode(kind, x, y)
  }, [addNode])

  // ── Port mouse down ────────────────────────────────────────────────────────
  const onPortMouseDown = useCallback((
    e: ReactMouseEvent, nodeId: string, portId: string, isOutput: boolean, portType: PortDataType
  ) => {
    e.stopPropagation(); e.preventDefault()
    const node = nodesRef.current.find((n) => n.id === nodeId)
    if (!node) return
    const pos = portPosition(node, portId, isOutput)
    const { pan, zoom } = viewportRef.current
    const r = canvasRef.current?.getBoundingClientRect()
    connRef.current = {
      fromNodeId: nodeId, fromPortId: portId, fromIsOutput: isOutput, fromPortType: portType,
      startX:   pos.x * zoom + pan.x, startY:   pos.y * zoom + pan.y,
      currentX: e.clientX - (r?.left ?? 0), currentY: e.clientY - (r?.top ?? 0),
    }
    setConnLine({ x1: pos.x * zoom + pan.x, y1: pos.y * zoom + pan.y, x2: e.clientX - (r?.left ?? 0), y2: e.clientY - (r?.top ?? 0) })
    setCursor('crosshair')
  }, [])

  // ── Node mouse down ────────────────────────────────────────────────────────
  const onNodeMouseDown = useCallback((e: ReactMouseEvent, nodeId: string) => {
    if (connRef.current) return
    const node = nodesRef.current.find((n) => n.id === nodeId)
    if (node?.locked) return  // respect lock
    const r = canvasRef.current?.getBoundingClientRect()
    if (!r) return
    const mx = e.clientX - r.left, my = e.clientY - r.top
    if (!e.shiftKey && !selectedRef.current.has(nodeId)) selectNode(nodeId, false)
    else if (e.shiftKey) selectNode(nodeId, true)
    const snap: Record<string, { x: number; y: number }> = {}
    nodesRef.current.forEach((n) => { snap[n.id] = { x: n.x, y: n.y } })
    gestureRef.current = { type: 'node', startMX: mx, startMY: my, snap }
    dragPositionsRef.current = {}
  }, [selectNode])

  // ── Canvas mouse down ──────────────────────────────────────────────────────
  const onCanvasMouseDown = useCallback((e: ReactMouseEvent) => {
    setCtxMenu(null)
    const r = canvasRef.current?.getBoundingClientRect()
    if (!r) return
    const mx = e.clientX - r.left, my = e.clientY - r.top
    if (e.button === 1 || (e.button === 0 && (e.altKey || e.metaKey))) {
      e.preventDefault()
      const { pan } = viewportRef.current
      gestureRef.current = { type: 'pan', startMX: mx, startMY: my, startPX: pan.x, startPY: pan.y }
      setCursor('grabbing')
    } else if (e.button === 0) {
      if (!e.shiftKey) clearSelection()
      gestureRef.current = { type: 'select', startMX: mx, startMY: my }
    }
  }, [clearSelection])

  const onCanvasContextMenu = useCallback((e: ReactMouseEvent) => {
    e.preventDefault()
    const r = canvasRef.current?.getBoundingClientRect()
    if (!r) return
    const mx = e.clientX - r.left, my = e.clientY - r.top
    const { pan, zoom } = viewportRef.current
    setCtxMenu({ screenX: e.clientX, screenY: e.clientY, worldX: (mx - pan.x) / zoom, worldY: (my - pan.y) / zoom })
  }, [])

  // ── Global mouse move / up ─────────────────────────────────────────────────
  useEffect(() => {
    const snapEnabled = () => snapGridRef.current

    const onMove = (e: MouseEvent) => {
      const r = canvasRef.current?.getBoundingClientRect()
      if (!r) return
      const mx = e.clientX - r.left, my = e.clientY - r.top
      const g  = gestureRef.current
      const vp = viewportRef.current

      if (g?.type === 'node') {
        const dx  = (mx - g.startMX) / vp.zoom
        const dy  = (my - g.startMY) / vp.zoom
        const sel = selectedRef.current
        const pending: Record<string, { x: number; y: number }> = {}
        nodesRef.current.forEach((n) => {
          if (sel.has(n.id) && !n.locked) {
            const raw = snapPos(g.snap[n.id].x + dx, g.snap[n.id].y + dy, snapEnabled())
            pending[n.id] = raw
          }
        })
        dragPositionsRef.current = pending
        // B-07 real fix: only update local overlay state during drag — no Zustand write
        setDragOverlay({...pending})
      }

      if (g?.type === 'pan') {
        setViewport({ ...vp, pan: { x: g.startPX + (mx - g.startMX), y: g.startPY + (my - g.startMY) } })
      }

      if (g?.type === 'select') {
        const x1 = Math.min(g.startMX, mx), y1 = Math.min(g.startMY, my)
        const x2 = Math.max(g.startMX, mx), y2 = Math.max(g.startMY, my)
        if (Math.abs(mx - g.startMX) > 4 || Math.abs(my - g.startMY) > 4) {
          // B-01: write to ref (avoids stale closure) AND state (for render)
          selBoxRef.current = { x1, y1, x2, y2 }
          setSelBox({ x1, y1, x2, y2 })
        }
      }

      if (connRef.current) setConnLine({ x1: connRef.current.startX, y1: connRef.current.startY, x2: mx, y2: my })
    }

    const onUp = (e: MouseEvent) => {
      const g  = gestureRef.current
      const vp = viewportRef.current

      if (g?.type === 'node') {
        if (Object.keys(dragPositionsRef.current).length > 0) {
          updateManyPositions(dragPositionsRef.current)  // ONE write on commit
        }
        setDragOverlay({})
        pushHistory(); persistActiveWorkspace()
        dragPositionsRef.current = {}
      }

      setCursor('grab')

      // B-01: read from ref — always current, never stale
      if (g?.type === 'select' && selBoxRef.current) {
        const sb = selBoxRef.current
        const { pan, zoom } = vp
        const wTL = { x: (sb.x1 - pan.x) / zoom, y: (sb.y1 - pan.y) / zoom }
        const wBR = { x: (sb.x2 - pan.x) / zoom, y: (sb.y2 - pan.y) / zoom }
        const hit = nodesRef.current.filter((n: CanvasNode) => {
          const def = NODE_DEFINITIONS[n.type]; if (!def) return false
          const nw = n.width ?? def.defaultWidth, nh = n.height ?? def.defaultHeight
          return n.x < wBR.x && n.x + nw > wTL.x && n.y < wBR.y && n.y + nh > wTL.y
        })
        selectMany(hit.map((n) => n.id))
        selBoxRef.current = null
        setSelBox(null)
      }

      gestureRef.current = null

      if (connRef.current) {
        const { fromNodeId, fromPortId, fromIsOutput, fromPortType } = connRef.current
        const el      = document.elementFromPoint(e.clientX, e.clientY)
        const toNodeId = (el as HTMLElement | null)?.dataset?.pnode
        const toPortId = (el as HTMLElement | null)?.dataset?.pid
        const toIsOut  = (el as HTMLElement | null)?.dataset?.pout === '1'
        if (toNodeId && toPortId && toNodeId !== fromNodeId && fromIsOutput !== toIsOut) {
          let fn = fromNodeId, fp = fromPortId, tn = toNodeId, tp = toPortId
          if (!fromIsOutput) { const _fn = fn, _fp = fp; fn = tn; fp = tp; tn = _fn; tp = _fp }
          const toNodeDef = NODE_DEFINITIONS[(nodesRef.current.find((n: CanvasNode) => n.id === tn)?.type ?? 'note') as NodeKind]
          const toPortDef = toNodeDef?.inputs.find((p) => p.id === tp)
          if (canPortsConnect(fromPortType, toPortDef?.type ?? 'any')) addEdge(fn, fp, tn, tp, fromPortType)
        }
        connRef.current = null; setConnLine(null); setCursor('grab')
      }
    }

    document.addEventListener('mousemove', onMove, { passive: true })
    document.addEventListener('mouseup', onUp)
    return () => { document.removeEventListener('mousemove', onMove); document.removeEventListener('mouseup', onUp) }
    // B-01: selBox removed from deps (we use selBoxRef)
  }, [addEdge, persistActiveWorkspace, pushHistory, selectMany, setViewport, updateManyPositions])

  // ── Wheel zoom ─────────────────────────────────────────────────────────────
  useEffect(() => {
    const el = canvasRef.current; if (!el) return
    const onWheel = (e: WheelEvent) => {
      e.preventDefault()
      const r = el.getBoundingClientRect()
      const mx = e.clientX - r.left, my = e.clientY - r.top
      const vp = viewportRef.current
      const factor = e.deltaY < 0 ? 1.1 : 0.91
      const nz = clamp(vp.zoom * factor, CANVAS.minZoom, CANVAS.maxZoom)
      const s  = nz / vp.zoom
      setViewport({ zoom: nz, pan: { x: mx - (mx - vp.pan.x) * s, y: my - (my - vp.pan.y) * s } })
    }
    el.addEventListener('wheel', onWheel, { passive: false })
    return () => el.removeEventListener('wheel', onWheel)
  }, [setViewport])

  // ── Resize observer ────────────────────────────────────────────────────────
  useEffect(() => {
    const ro = new ResizeObserver((entries) => {
      const { width, height } = entries[0].contentRect
      setCanvSize({ w: width, h: height })
    })
    if (canvasRef.current) ro.observe(canvasRef.current)
    return () => ro.disconnect()
  }, [])

  // ── Keyboard shortcuts ─────────────────────────────────────────────────────
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const tag = (document.activeElement as HTMLElement)?.tagName
      if (tag === 'TEXTAREA' || tag === 'INPUT') return

      if (e.key === 'Delete' || e.key === 'Backspace') selectedRef.current.forEach((id) => deleteNode(id))
      if (e.key === 'Escape')   { clearSelection(); setCtxMenu(null); setShowCommandPalette(false); setShowSearch(false); setShowIntelligence(false) }
      if (e.key === 'a' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); selectAll() }
      if (e.key === 'z' && (e.ctrlKey || e.metaKey) && !e.shiftKey) { e.preventDefault(); undo() }
      if ((e.key === 'y' && (e.ctrlKey || e.metaKey)) || (e.key === 'z' && (e.ctrlKey || e.metaKey) && e.shiftKey)) { e.preventDefault(); redo() }
      if (e.key === 'f' || e.key === 'F') fitView()
      if (e.key === '?' || e.key === '/') setShowShortcuts((p) => !p)
      if (e.key === 'd' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); selectedRef.current.forEach((id) => duplicateNode(id)) }
      if (e.key === 'k' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); setShowCommandPalette(true) }
      // NEW shortcuts
      if (e.key === 'c' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); copySelected() }
      if (e.key === 'v' && (e.ctrlKey || e.metaKey)) { e.preventDefault(); pasteClipboard() }
      if (e.key === 'F' && (e.ctrlKey || e.metaKey) && e.shiftKey) { e.preventDefault(); setShowSearch(true) }
      if ((e.key === 'g' || e.key === 'G') && !e.ctrlKey && !e.metaKey) toggleSnapToGrid()
    }
    document.addEventListener('keydown', onKey)
    return () => document.removeEventListener('keydown', onKey)
  }, [clearSelection, copySelected, deleteNode, duplicateNode, fitView, pasteClipboard, redo, selectAll, toggleSnapToGrid, undo])

  // ── Import handler ─────────────────────────────────────────────────────────
  const handleImport = (e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]; if (!file) return
    const reader = new FileReader()
    reader.onload = (ev) => {
      const result = parseImportedJSON(ev.target?.result as string)
      if (result) { importWorkspaceData(result.nodes, result.edges); setTimeout(fitView, 120) }
    }
    reader.readAsText(file); e.target.value = ''
  }

  // ── Search jump handler ────────────────────────────────────────────────────
  const handleJumpTo = useCallback((nodeId: string, viewport: ViewportState) => {
    setViewport(viewport)
    selectNode(nodeId, false)
    // Trigger ping animation on the node
    setPingNodes(new Set([nodeId]))
    setTimeout(() => setPingNodes(new Set()), 800)
  }, [setViewport, selectNode])

  // ── Dot grid ───────────────────────────────────────────────────────────────
  const { pan, zoom } = viewport
  const dotGap = Math.round(CANVAS.dotBaseSize * zoom)
  const dotOX  = ((pan.x % dotGap) + dotGap) % dotGap
  const dotOY  = ((pan.y % dotGap) + dotGap) % dotGap

  const groupNodes = nodes.filter((n: CanvasNode) =>  NODE_DEFINITIONS[n.type]?.isContainer)
  const flowNodes  = nodes.filter((n: CanvasNode) =>  NODE_DEFINITIONS[n.type] && !NODE_DEFINITIONS[n.type].isContainer)

  const hasConn      = !!connLine
  const fromPortType = connRef.current?.fromPortType ?? 'any'

  if (!activeWorkspace) return null

  const saveLabel = saveStatus === 'saving' ? '···' : saveStatus === 'saved' ? '✓ saved' : '•'
  const saveColor = saveStatus === 'saving' ? THEME.warning : saveStatus === 'saved' ? THEME.accent : THEME.textMuted

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: THEME.bg, fontFamily: "'Outfit', system-ui, sans-serif" }}>

      {/* ── Top Bar ── */}
      <div style={{
        height: 48, display: 'flex', alignItems: 'center', gap: 8,
        padding: '0 14px', background: THEME.bgNav, borderBottom: `1px solid ${THEME.border}`,
        flexShrink: 0, backdropFilter: 'blur(20px)', zIndex: 100,
      }}>
        <TextBtn label="← Workspaces" onClick={closeWorkspace} small />
        <Divider vertical />

        <div style={{ width: 8, height: 8, borderRadius: '50%', background: activeWorkspace.color, boxShadow: `0 0 8px ${activeWorkspace.color}`, flexShrink: 0 }} />
        <span style={{ fontSize: 13.5, fontWeight: 600, color: THEME.text, letterSpacing: '-0.015em', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
          {activeWorkspace.name}
        </span>

        <span style={{ fontSize: 10, color: saveColor, fontFamily: "'DM Mono', monospace", letterSpacing: '0.04em', flexShrink: 0, transition: 'color 0.3s' }}>
          {saveLabel}
        </span>

        <Divider vertical />

        <div style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <Tooltip label="Undo (⌘Z)"><IconBtn icon="↶" onClick={undo} small aria-label="Undo last action" /></Tooltip>
          <Tooltip label="Redo (⌘⇧Z)"><IconBtn icon="↷" onClick={redo} small aria-label="Redo last action" /></Tooltip>
          <Divider vertical />
          <Tooltip label="Fit View (F)"><IconBtn icon="⊞" onClick={fitView} small /></Tooltip>
          <Tooltip label="Auto Layout"><IconBtn icon="⊟" onClick={() => { autoLayout(); setTimeout(fitView, 160) }} small /></Tooltip>
          <Divider vertical />
          <Tooltip label={`Snap to Grid (G) — ${snapToGrid ? 'ON' : 'OFF'}`}>
            <IconBtn icon="⊹" onClick={toggleSnapToGrid} small style={{ color: snapToGrid ? THEME.accent : THEME.textMuted }} />
          </Tooltip>
          <Tooltip label="Global Search (⌘⇧F)"><IconBtn icon="⌕" onClick={() => setShowSearch(true)} small /></Tooltip>
          <Tooltip label="Command Palette (⌘K)"><IconBtn icon="⌘" onClick={() => setShowCommandPalette(true)} small /></Tooltip>
          <Divider vertical />
          <Tooltip label="Compile Workflow"><IconBtn icon="▶" onClick={() => setShowCompile(true)} small /></Tooltip>
          <Tooltip label={`Flow Intelligence${showIntelligence ? ' — ON' : ''}`}>
            <IconBtn icon="🧠" onClick={() => setShowIntelligence(x => !x)} small
              style={{ color: showIntelligence ? THEME.accent : THEME.textMuted }} />
          </Tooltip>
          <Divider vertical />
          <Tooltip label="Export JSON"><IconBtn icon="↑" onClick={() => exportWorkspaceToJSON({ ...activeWorkspace, nodes, edges })} small /></Tooltip>
          <Tooltip label="Import JSON"><IconBtn icon="↓" onClick={() => importRef.current?.click()} small /></Tooltip>
          <input ref={importRef} type="file" accept=".json" onChange={handleImport} style={{ display: 'none' }} />
          <Divider vertical />
          <Tooltip label="Keyboard Shortcuts (?)"><IconBtn icon="⌨" onClick={() => setShowShortcuts((p) => !p)} small /></Tooltip>
        </div>

        {/* Status bar */}
        <div style={{ display: 'flex', gap: 10, paddingLeft: 8, borderLeft: `1px solid ${THEME.border}`, flexShrink: 0 }}>
          {([
            [`${nodes.length}`,            'nodes'],
            [`${edges.length}`,            'edges'],
            [`${selectedNodeIds.size}`,    'sel'],
            [`${Math.round(zoom * 100)}%`, 'zoom'],
          ] as [string, string][]).map(([val, lbl]) => (
            <div key={lbl} style={{ display: 'flex', gap: 3, alignItems: 'baseline' }}>
              <span style={{ fontSize: 12, fontWeight: 600, color: THEME.text, fontFamily: "'DM Mono', monospace" }}>{val}</span>
              <span style={{ fontSize: 9.5, color: THEME.textMuted, letterSpacing: '0.06em' }}>{lbl}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── Main Area ── */}
      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        <NodePalette onAddNode={handleAddFromPalette} onCommandPalette={() => setShowCommandPalette(true)} />

        <div style={{ flex: 1, position: 'relative', overflow: 'hidden' }}>
          <div
            ref={canvasRef}
            data-canvas-root
            role="application"
            aria-label="Workflow Canvas — drag to pan, scroll to zoom, right-click for context menu"
            onMouseDown={onCanvasMouseDown}
            onContextMenu={onCanvasContextMenu}
            style={{
              position: 'absolute', inset: 0, cursor,
              background: THEME.canvas,
              backgroundImage: `radial-gradient(circle, ${THEME.dot} 1px, transparent 1px)`,
              backgroundSize: `${dotGap}px ${dotGap}px`,
              backgroundPosition: `${dotOX}px ${dotOY}px`,
            }}
          >
            {/* ── SVG Edge Layer ── */}
            <svg style={{ position: 'absolute', inset: 0, width: '100%', height: '100%', pointerEvents: 'none', zIndex: 1 }}>
              <defs>
                <filter id="edge-glow">
                  <feGaussianBlur stdDeviation="2.5" result="coloredBlur" />
                  <feMerge><feMergeNode in="coloredBlur" /><feMergeNode in="SourceGraphic" /></feMerge>
                </filter>
              </defs>

              {edges.map((edge) => {
                const fn = nodes.find((n) => n.id === edge.from)
                const tn = nodes.find((n) => n.id === edge.to)
                if (!fn || !tn) return null
                const p1 = portPosition(fn, edge.fromPort, true)
                const p2 = portPosition(tn, edge.toPort, false)
                const sx1 = p1.x * zoom + pan.x, sy1 = p1.y * zoom + pan.y
                const sx2 = p2.x * zoom + pan.x, sy2 = p2.y * zoom + pan.y
                const pathD = bezierPath(sx1, sy1, sx2, sy2)
                const isHov = hovEdge === edge.id
                const mid   = bezierMidpoint(sx1, sy1, sx2, sy2)
                const edgeColor = edge.color ?? THEME.textMuted
                return (
                  <CanvasEdgeMemo
                    key={edge.id}
                    edge={edge}
                    pathD={pathD}
                    edgeColor={edgeColor}
                    isHov={isHov}
                    mid={mid}
                    onMouseEnter={() => setHovEdge(edge.id)}
                    onMouseLeave={() => setHovEdge(null)}
                    onDelete={() => deleteEdge(edge.id)}
                  />
                )
              })}

              {/* Live connection line */}
              {connLine && (
                <path d={bezierPath(connLine.x1, connLine.y1, connLine.x2, connLine.y2)}
                  stroke={THEME.accent} strokeWidth={2} fill="none" strokeDasharray="6,4" opacity={0.9}
                  className="edge-animated"
                  style={{ pointerEvents: 'none' }} />
              )}

              {/* Selection box */}
              {selBox && (
                <rect x={selBox.x1} y={selBox.y1}
                  width={selBox.x2 - selBox.x1} height={selBox.y2 - selBox.y1}
                  fill={`${THEME.accent}08`} stroke={THEME.accent} strokeWidth={1} strokeDasharray="4,2"
                  style={{ pointerEvents: 'none' }} />
              )}
            </svg>

            {/* ── Node Transform Layer ── */}
            <div style={{
              position: 'absolute', inset: 0,
              transform: `translate(${pan.x}px, ${pan.y}px) scale(${zoom})`,
              transformOrigin: '0 0', zIndex: 2,
            }}>
              {groupNodes.map((node) => (
                <GroupNode key={node.id} node={node} selected={selectedNodeIds.has(node.id)}
                  onMouseDown={onNodeMouseDown} onDelete={deleteNode}
                  onResize={(id, w, h) => updateNodeSize(id, w, h)} />
              ))}
              {flowNodes.map((node) => (
                <FlowNode key={node.id}
                  node={dragOverlay[node.id] ? {...node, ...dragOverlay[node.id]} : node}
                  selected={selectedNodeIds.has(node.id) || pingNodes.has(node.id)}
                  onMouseDown={onNodeMouseDown} onPortMouseDown={onPortMouseDown}
                  onDelete={deleteNode}
                  onContentChange={(id, content) => updateNodeData(id, { content })}
                  connActive={hasConn} connFromType={fromPortType as PortDataType} />
              ))}
            </div>

            {/* Empty state */}
            {nodes.length === 0 && (
              <div style={{
                position: 'absolute', inset: 0,
                display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center',
                pointerEvents: 'none', gap: 0,
              }}>
                <div style={{ fontSize: 48, opacity: 0.08, marginBottom: 20, lineHeight: 1 }}>◈</div>
                <div style={{ fontSize: 15, fontWeight: 700, color: THEME.textSub, marginBottom: 8, letterSpacing: '-0.01em' }}>
                  Canvas is empty
                </div>
                <div style={{ fontSize: 12, color: THEME.textMuted, opacity: 0.7, textAlign: 'center', lineHeight: 2, fontFamily: "'DM Mono', monospace" }}>
                  <span style={{ color: THEME.accent, opacity: 1 }}>← click a node</span> in the palette to add<br />
                  <span>right-click</span> anywhere to insert<br />
                  <span style={{ color: THEME.accent, opacity: 1 }}>⌘K</span> for command palette
                </div>
                <div style={{
                  marginTop: 24,
                  display: 'flex', gap: 8, flexWrap: 'wrap', justifyContent: 'center',
                  maxWidth: 320,
                }}>
                  {[
                    { icon: '⚡', label: 'Start with Trigger', color: '#F59E0B' },
                    { icon: '✦', label: 'Start with Prompt',  color: '#00e5b4' },
                    { icon: '⊳', label: 'Start with Input',   color: '#60a5fa' },
                  ].map((hint) => (
                    <div key={hint.label} style={{
                      padding: '5px 12px', borderRadius: 20,
                      border: `1px solid ${hint.color}30`,
                      background: `${hint.color}08`,
                      fontSize: 10.5, color: hint.color, opacity: 0.6,
                      fontFamily: "'DM Mono', monospace",
                      display: 'flex', alignItems: 'center', gap: 5,
                    }}>
                      <span>{hint.icon}</span>
                      <span>{hint.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Snap indicator */}
            {snapToGrid && (
              <div style={{
                position: 'absolute', bottom: 12, left: '50%', transform: 'translateX(-50%)',
                background: `${THEME.accent}20`, border: `1px solid ${THEME.accent}40`,
                borderRadius: 20, padding: '3px 10px',
                fontSize: 9.5, color: THEME.accent, fontFamily: "'DM Mono', monospace",
                letterSpacing: '0.06em', pointerEvents: 'none',
              }}>
                SNAP 8px
              </div>
            )}

            {ctxMenu && (
              <ContextMenu screenX={ctxMenu.screenX} screenY={ctxMenu.screenY}
                worldX={ctxMenu.worldX} worldY={ctxMenu.worldY}
                onAddNode={addNode} onClose={() => setCtxMenu(null)} />
            )}

            {showMinimap && (
              <Minimap nodes={nodes} edges={edges} viewport={viewport} canvasSize={canvSize}
                onJump={(wx, wy) => {
                  setViewport({ ...viewportRef.current, pan: { x: canvSize.w / 2 - wx * zoom, y: canvSize.h / 2 - wy * zoom } })
                }} />
            )}
          </div>
        </div>

        <InspectorPanel
          node={inspectedNode} allNodes={nodes} edges={edges}
          onUpdateData={(id, updates) => updateNodeData(id, updates as Parameters<typeof updateNodeData>[1])}
          onDelete={deleteNode} onDuplicate={duplicateNode} />
      </div>

      {/* ── Overlays ── */}
      {showCompile    && <CompileModal workspaceName={activeWorkspace.name} nodes={nodes} edges={edges} onClose={() => setShowCompile(false)} />}
      {showIntelligence && (
        <IntelligencePanel
          nodes={nodes} edges={edges}
          onHighlightNode={(id) => { selectNode(id, false) }}
          onClose={() => setShowIntelligence(false)}
        />
      )}
      {showShortcuts  && <ShortcutsModal onClose={() => setShowShortcuts(false)} />}
      {showCommandPalette && <CommandPalette onAddNode={handleAddFromPalette} onClose={() => setShowCommandPalette(false)} />}
      {showSearch && (
        <SearchModal
          nodes={nodes}
          canvasWidth={canvSize.w}
          canvasHeight={canvSize.h}
          onClose={() => setShowSearch(false)}
          onJumpTo={handleJumpTo}
        />
      )}
    </div>
  )
}
