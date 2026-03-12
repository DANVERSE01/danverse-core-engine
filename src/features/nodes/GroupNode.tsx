import { useState, useRef, useEffect, type MouseEvent as ReactMouseEvent } from 'react'
import type { CanvasNode } from '@/types'
import { NODE_DEFINITIONS, THEME } from '@/lib/constants'
import { clamp } from '@/lib/geometry'

interface GroupNodeProps {
  node: CanvasNode
  selected: boolean
  onMouseDown: (e: ReactMouseEvent, id: string) => void
  onDelete: (id: string) => void
  onResize: (id: string, width: number, height: number) => void
}

export function GroupNode({ node, selected, onMouseDown, onDelete, onResize }: GroupNodeProps) {
  const [hov, setHov] = useState(false)
  const resizeRef = useRef<HTMLDivElement>(null)
  const def = NODE_DEFINITIONS.group

  const w = node.width ?? def.defaultWidth
  const h = node.height ?? def.defaultHeight
  const title = ('title' in node.data ? node.data.title : '') || 'Group'

  useEffect(() => {
    const el = resizeRef.current
    if (!el) return

    const onDown = (e: MouseEvent) => {
      e.stopPropagation()
      const startX = e.clientX
      const startY = e.clientY
      const startW = node.width ?? def.defaultWidth
      const startH = node.height ?? def.defaultHeight

      const onMove = (ev: MouseEvent) => {
        onResize(
          node.id,
          clamp(startW + ev.clientX - startX, 180, 1400),
          clamp(startH + ev.clientY - startY, 120, 1000)
        )
      }

      const onUp = () => {
        document.removeEventListener('mousemove', onMove)
        document.removeEventListener('mouseup', onUp)
      }

      document.addEventListener('mousemove', onMove)
      document.addEventListener('mouseup', onUp)
    }

    el.addEventListener('mousedown', onDown)
    return () => el.removeEventListener('mousedown', onDown)
  }, [node.id, node.width, node.height, def.defaultWidth, def.defaultHeight, onResize])

  return (
    <div
      onMouseDown={(e) => onMouseDown(e, node.id)}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{
        position: 'absolute',
        left: node.x,
        top: node.y,
        width: w,
        height: h,
        border: `1px dashed ${selected ? THEME.accent : hov ? THEME.borderHover : THEME.border}`,
        borderRadius: 10,
        background: 'rgba(255,255,255,0.012)',
        boxShadow: selected ? `0 0 0 1px ${THEME.accentDim}` : 'none',
        cursor: 'grab',
        userSelect: 'none',
      }}
    >
      {/* Header */}
      <div
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 6,
          padding: '8px 12px 0',
          position: 'relative',
        }}
      >
        <span
          style={{
            fontSize: 9,
            color: THEME.textMuted,
            fontFamily: "'DM Mono', monospace",
            letterSpacing: '0.1em',
          }}
        >
          GROUP
        </span>
        <span
          style={{
            flex: 1,
            fontSize: 11.5,
            color: THEME.textSub,
            fontWeight: 500,
          }}
        >
          {title}
        </span>
        {(hov || selected) && (
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); onDelete(node.id) }}
            style={{
              background: 'none',
              border: 'none',
              color: THEME.textMuted,
              cursor: 'pointer',
              padding: 2,
              fontSize: 10,
              lineHeight: 1,
              fontFamily: 'inherit',
            }}
          >
            ✕
          </button>
        )}
      </div>

      {/* Resize handle */}
      <div
        ref={resizeRef}
        style={{
          position: 'absolute',
          right: 0,
          bottom: 0,
          width: 18,
          height: 18,
          cursor: 'se-resize',
          display: 'flex',
          alignItems: 'flex-end',
          justifyContent: 'flex-end',
          paddingRight: 5,
          paddingBottom: 5,
        }}
      >
        <svg width="8" height="8" viewBox="0 0 8 8">
          <path d="M8 0L0 8M8 4L4 8" stroke={THEME.textMuted} strokeWidth="1" />
        </svg>
      </div>
    </div>
  )
}
