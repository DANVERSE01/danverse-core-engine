import { useState } from 'react'
import type { NodeKind } from '@/types'
import { NODE_DEFINITIONS, THEME } from '@/lib/constants'

interface ContextMenuProps {
  screenX: number
  screenY: number
  worldX: number
  worldY: number
  onAddNode: (kind: NodeKind, x: number, y: number) => void
  onClose: () => void
}

export function ContextMenu({ screenX, screenY, worldX, worldY, onAddNode, onClose }: ContextMenuProps) {
  const flowEntries = Object.entries(NODE_DEFINITIONS).filter(([, def]) => !def.isContainer) as [NodeKind, (typeof NODE_DEFINITIONS)[NodeKind]][]
  const containerEntries = Object.entries(NODE_DEFINITIONS).filter(([, def]) => def.isContainer) as [NodeKind, (typeof NODE_DEFINITIONS)[NodeKind]][]

  const MenuItem = ({ kind, def }: { kind: NodeKind; def: (typeof NODE_DEFINITIONS)[NodeKind] }) => {
    const [hov, setHov] = useState(false)
    return (
      <div
        onClick={() => { onAddNode(kind, worldX, worldY); onClose() }}
        onMouseEnter={() => setHov(true)}
        onMouseLeave={() => setHov(false)}
        style={{
          display: 'flex',
          alignItems: 'center',
          gap: 10,
          padding: '7px 10px',
          borderRadius: 6,
          cursor: 'pointer',
          background: hov ? THEME.bgHover : 'transparent',
          transition: 'background 0.1s',
        }}
      >
        <span style={{ fontSize: 13, lineHeight: 1 }}>{def.icon}</span>
        <span style={{ fontSize: 12, color: THEME.text, fontWeight: 500 }}>{def.label}</span>
        <div style={{ width: 6, height: 6, borderRadius: '50%', background: def.color, marginLeft: 'auto' }} />
      </div>
    )
  }

  return (
    <div
      style={{
        position: 'fixed',
        left: screenX,
        top: screenY,
        zIndex: 5000,
        background: THEME.bgPanel,
        border: `1px solid ${THEME.border}`,
        borderRadius: 9,
        padding: 6,
        boxShadow: `0 8px 32px ${THEME.shadow}`,
        minWidth: 170,
      }}
      onMouseDown={(e) => e.stopPropagation()}
    >
      <div
        style={{
          fontSize: 9,
          color: THEME.textMuted,
          padding: '4px 8px 6px',
          letterSpacing: '0.1em',
          fontFamily: "'DM Mono', monospace",
        }}
      >
        ADD NODE
      </div>

      {flowEntries.map(([kind, def]) => (
        <MenuItem key={kind} kind={kind} def={def} />
      ))}

      {containerEntries.length > 0 && (
        <>
          <div style={{ height: 1, background: THEME.border, margin: '4px 0' }} />
          {containerEntries.map(([kind, def]) => (
            <MenuItem key={kind} kind={kind} def={def} />
          ))}
        </>
      )}
    </div>
  )
}
