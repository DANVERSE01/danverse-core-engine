import type { CanvasNode, CanvasEdge, ViewportState } from '@/types'
import { NODE_DEFINITIONS, THEME } from '@/lib/constants'
import { portPosition, bezierPath } from '@/lib/geometry'

const MAP_W = 148
const MAP_H = 90
const PAD = 60

interface MinimapProps {
  nodes: CanvasNode[]
  edges: CanvasEdge[]
  viewport: ViewportState
  canvasSize: { w: number; h: number }
  onJump: (worldX: number, worldY: number) => void
}

export function Minimap({ nodes, edges, viewport, canvasSize, onJump }: MinimapProps) {
  const { pan, zoom } = viewport

  const flowNodes = nodes.filter(
    (n) => NODE_DEFINITIONS[n.type] && !NODE_DEFINITIONS[n.type].isContainer
  )
  if (!flowNodes.length) return null

  const allX = flowNodes.flatMap((n) => [n.x, n.x + (n.width ?? NODE_DEFINITIONS[n.type]?.defaultWidth ?? 200)])
  const allY = flowNodes.flatMap((n) => [n.y, n.y + (n.height ?? NODE_DEFINITIONS[n.type]?.defaultHeight ?? 120)])

  const mnX = Math.min(...allX) - PAD
  const mxX = Math.max(...allX) + PAD
  const mnY = Math.min(...allY) - PAD
  const mxY = Math.max(...allY) + PAD

  const sc = Math.min(MAP_W / (mxX - mnX || 1), MAP_H / (mxY - mnY || 1))
  const ox = (MAP_W - (mxX - mnX) * sc) / 2 - mnX * sc
  const oy = (MAP_H - (mxY - mnY) * sc) / 2 - mnY * sc

  const vpX = (-pan.x / zoom) * sc + ox
  const vpY = (-pan.y / zoom) * sc + oy
  const vpW = (canvasSize.w / zoom) * sc
  const vpH = (canvasSize.h / zoom) * sc

  return (
    <div
      style={{
        position: 'absolute',
        bottom: 16,
        right: 16,
        width: MAP_W,
        background: THEME.bgPanel,
        border: `1px solid ${THEME.border}`,
        borderRadius: 8,
        overflow: 'hidden',
        boxShadow: `0 4px 16px ${THEME.shadow}`,
        userSelect: 'none',
      }}
    >
      <div
        style={{
          padding: '4px 8px',
          borderBottom: `1px solid ${THEME.borderSub}`,
        }}
      >
        <span
          style={{
            fontSize: 9,
            color: THEME.textMuted,
            letterSpacing: '0.12em',
            fontFamily: "'DM Mono', monospace",
          }}
        >
          MAP
        </span>
      </div>
      <svg
        width={MAP_W}
        height={MAP_H}
        style={{ display: 'block', cursor: 'pointer' }}
        onClick={(e) => {
          const r = e.currentTarget.getBoundingClientRect()
          const wx = (e.clientX - r.left - ox) / sc
          const wy = (e.clientY - r.top - oy) / sc
          onJump(wx, wy)
        }}
      >
        {edges.map((edge) => {
          const fn = nodes.find((n) => n.id === edge.from)
          const tn = nodes.find((n) => n.id === edge.to)
          if (!fn || !tn) return null
          const p1 = portPosition(fn, edge.fromPort, true)
          const p2 = portPosition(tn, edge.toPort, false)
          return (
            <path
              key={edge.id}
              d={bezierPath(p1.x * sc + ox, p1.y * sc + oy, p2.x * sc + ox, p2.y * sc + oy)}
              stroke={edge.color ?? THEME.textMuted}
              strokeWidth={1}
              fill="none"
              opacity={0.4}
            />
          )
        })}

        {flowNodes.map((n) => {
          const def = NODE_DEFINITIONS[n.type]
          const nw = ((n.width ?? def?.defaultWidth ?? 200)) * sc
          const nh = ((n.height ?? def?.defaultHeight ?? 120)) * sc
          return (
            <rect
              key={n.id}
              x={n.x * sc + ox}
              y={n.y * sc + oy}
              width={Math.max(nw, 3)}
              height={Math.max(nh, 3)}
              rx={2}
              fill={def?.color ?? THEME.textMuted}
              opacity={0.6}
            />
          )
        })}

        {/* Viewport indicator */}
        <rect
          x={vpX}
          y={vpY}
          width={vpW}
          height={vpH}
          fill="none"
          stroke={THEME.accent}
          strokeWidth={1}
          opacity={0.6}
          rx={2}
        />
      </svg>
    </div>
  )
}
