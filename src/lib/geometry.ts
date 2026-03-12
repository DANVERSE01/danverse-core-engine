import type { CanvasNode, CanvasEdge } from '@/types'
import { NODE_DEFINITIONS, CANVAS } from './constants'

// ─────────────────────────────────────────────────────────────────────────────
// Math Utilities
// ─────────────────────────────────────────────────────────────────────────────

export function clamp(value: number, min: number, max: number): number {
  return Math.max(min, Math.min(max, value))
}

// ─────────────────────────────────────────────────────────────────────────────
// Port Positioning
// Header height is 40px; ports are distributed within the remaining body.
// B-02 fix: when portId is '' or not found, return the side midpoint
// (left for inputs, right for outputs) — graceful virtual anchor.
// ─────────────────────────────────────────────────────────────────────────────

const HEADER_HEIGHT = 40

export function portPosition(
  node: CanvasNode,
  portId: string,
  isOutput: boolean
): { x: number; y: number } {
  const def = NODE_DEFINITIONS[node.type]
  if (!def) return { x: node.x, y: node.y }

  const ports = isOutput ? def.outputs : def.inputs
  const idx = ports.findIndex((p) => p.id === portId)
  const h = node.height ?? def.defaultHeight
  const w = node.width ?? def.defaultWidth

  // B-02: empty or unknown portId → centre of the relevant side
  if (idx === -1) {
    return {
      x: node.x + (isOutput ? w : 0),
      y: node.y + h / 2,
    }
  }

  const count = ports.length || 1
  const usableH = h - HEADER_HEIGHT

  return {
    x: node.x + (isOutput ? w : 0),
    y: node.y + HEADER_HEIGHT + (usableH / (count + 1)) * (idx + 1),
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Bezier Path
// ─────────────────────────────────────────────────────────────────────────────

export function bezierPath(x1: number, y1: number, x2: number, y2: number): string {
  const dx = clamp(Math.abs(x2 - x1) * 0.5, 50, 260)
  return `M${x1},${y1} C${x1 + dx},${y1} ${x2 - dx},${y2} ${x2},${y2}`
}

export function bezierMidpoint(
  x1: number, y1: number, x2: number, y2: number
): { x: number; y: number } {
  const dx = clamp(Math.abs(x2 - x1) * 0.5, 50, 260)
  const cx1 = x1 + dx
  const cx2 = x2 - dx
  return {
    x: 0.125 * x1 + 0.375 * cx1 + 0.375 * cx2 + 0.125 * x2,
    y: 0.125 * y1 + 0.375 * y1 + 0.375 * y2 + 0.125 * y2,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Port Compatibility
// ─────────────────────────────────────────────────────────────────────────────

export function canPortsConnect(fromType: string, toType: string): boolean {
  return fromType === 'any' || toType === 'any' || fromType === toType
}

// ─────────────────────────────────────────────────────────────────────────────
// DAG Auto Layout  (Kahn topological sort → column × row placement)
// B-06 fix: after placing flow nodes, re-centre Group containers tightly
// around the bounding box of nodes they originally contained.
// ─────────────────────────────────────────────────────────────────────────────

export function dagAutoLayout(nodes: CanvasNode[], edges: CanvasEdge[]): CanvasNode[] {
  const PAD = CANVAS.fitPadding

  const flowNodes = nodes.filter((n) => !NODE_DEFINITIONS[n.type]?.isContainer)
  const groupNodes = nodes.filter((n) => NODE_DEFINITIONS[n.type]?.isContainer)

  // Kahn topological layering
  const outMap: Record<string, string[]> = {}
  const inDegree: Record<string, number> = {}

  flowNodes.forEach((n) => { outMap[n.id] = []; inDegree[n.id] = 0 })
  edges.forEach((e) => {
    if (outMap[e.from] !== undefined) outMap[e.from].push(e.to)
    if (inDegree[e.to] !== undefined) inDegree[e.to]++
  })

  const layers: Record<string, number> = {}
  const queue = Object.keys(inDegree).filter((id) => inDegree[id] === 0)
  queue.forEach((id) => (layers[id] = 0))

  while (queue.length) {
    const id = queue.shift()!
    ;(outMap[id] ?? []).forEach((tid) => {
      layers[tid] = Math.max(layers[tid] ?? 0, (layers[id] ?? 0) + 1)
      if (--inDegree[tid] === 0) queue.push(tid)
    })
  }

  flowNodes.forEach((n) => { if (layers[n.id] === undefined) layers[n.id] = 0 })

  // Assign column-row positions
  const columnBuckets: Record<number, CanvasNode[]> = {}
  flowNodes.forEach((n) => {
    const l = layers[n.id]
    if (!columnBuckets[l]) columnBuckets[l] = []
    columnBuckets[l].push(n)
  })

  const newPos: Record<string, { x: number; y: number }> = {}
  Object.keys(columnBuckets)
    .map(Number).sort((a, b) => a - b)
    .forEach((l) => {
      const col = columnBuckets[l]
      const x = PAD + l * CANVAS.autoLayoutColumnGap
      let cy = PAD
      col.forEach((n) => {
        newPos[n.id] = { x, y: cy }
        cy += (n.height ?? NODE_DEFINITIONS[n.type]?.defaultHeight ?? 120) + CANVAS.autoLayoutRowGap
      })
    })

  const placedFlow = flowNodes.map((n) => newPos[n.id] ? { ...n, ...newPos[n.id] } : n)

  // B-06: re-wrap group containers around their contained nodes
  const GROUP_INNER_PAD = 36
  const GROUP_HEADER_PAD = 52 // extra top clearance for group label

  const recentredGroups = groupNodes.map((grp) => {
    const gw = grp.width ?? NODE_DEFINITIONS[grp.type].defaultWidth
    const gh = grp.height ?? NODE_DEFINITIONS[grp.type].defaultHeight

    // Nodes whose original centres fell inside this group
    const contained = placedFlow.filter((n) => {
      const nw = n.width ?? NODE_DEFINITIONS[n.type]?.defaultWidth ?? 200
      const nh = n.height ?? NODE_DEFINITIONS[n.type]?.defaultHeight ?? 120
      const cx = n.x + nw / 2
      const cy = n.y + nh / 2
      return cx >= grp.x && cx <= grp.x + gw && cy >= grp.y && cy <= grp.y + gh
    })

    if (contained.length === 0) return grp

    const minX = Math.min(...contained.map((n) => n.x)) - GROUP_INNER_PAD
    const minY = Math.min(...contained.map((n) => n.y)) - GROUP_HEADER_PAD
    const maxX = Math.max(...contained.map((n) => n.x + (n.width ?? NODE_DEFINITIONS[n.type]?.defaultWidth ?? 200))) + GROUP_INNER_PAD
    const maxY = Math.max(...contained.map((n) => n.y + (n.height ?? NODE_DEFINITIONS[n.type]?.defaultHeight ?? 120))) + GROUP_INNER_PAD

    return { ...grp, x: minX, y: minY, width: maxX - minX, height: maxY - minY }
  })

  // Merge back: groups replace their originals, flow nodes use new positions
  const byId: Record<string, CanvasNode> = {}
  placedFlow.forEach((n) => (byId[n.id] = n))
  recentredGroups.forEach((n) => (byId[n.id] = n))

  return nodes.map((n) => byId[n.id] ?? n)
}

// ─────────────────────────────────────────────────────────────────────────────
// Fit-view calculation
// ─────────────────────────────────────────────────────────────────────────────

export interface FitViewResult {
  zoom: number
  pan: { x: number; y: number }
}

export function calculateFitView(
  nodes: CanvasNode[],
  canvasWidth: number,
  canvasHeight: number
): FitViewResult | null {
  const flowNodes = nodes.filter((n) => !NODE_DEFINITIONS[n.type]?.isContainer)
  if (!flowNodes.length) return null

  const PAD = CANVAS.fitPadding
  const minX = Math.min(...flowNodes.map((n) => n.x)) - PAD
  const maxX = Math.max(...flowNodes.map((n) => n.x + (n.width ?? NODE_DEFINITIONS[n.type]?.defaultWidth ?? 200))) + PAD
  const minY = Math.min(...flowNodes.map((n) => n.y)) - PAD
  const maxY = Math.max(...flowNodes.map((n) => n.y + (n.height ?? NODE_DEFINITIONS[n.type]?.defaultHeight ?? 120))) + PAD

  const zoom = clamp(
    Math.min((canvasWidth - 60) / (maxX - minX || 1), (canvasHeight - 60) / (maxY - minY || 1)),
    CANVAS.minZoom,
    1.5
  )

  return {
    zoom,
    pan: {
      x: (canvasWidth - (maxX - minX) * zoom) / 2 - minX * zoom,
      y: (canvasHeight - (maxY - minY) * zoom) / 2 - minY * zoom,
    },
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// B-10: HTML entity escaper — use for edge labels and any user text in SVG
// ─────────────────────────────────────────────────────────────────────────────

export function sanitiseLabel(raw: string): string {
  return raw
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}

/** @deprecated Use sanitiseLabel */
export const sanitiseText = sanitiseLabel

