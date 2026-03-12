import { useState } from 'react'
import type { WorkspaceMetadata } from '@/types'
import { THEME } from '@/lib/constants'

interface WorkspaceCardProps {
  workspace: WorkspaceMetadata
  onClick: () => void
  onDelete: (id: string) => void
}

export function WorkspaceCard({ workspace, onClick, onDelete }: WorkspaceCardProps) {
  const [hov, setHov] = useState(false)

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onClick={onClick}
      style={{
        background: THEME.bgCard,
        border: `1px solid ${hov ? workspace.color + '40' : THEME.border}`,
        borderRadius: 12,
        padding: '16px 18px',
        cursor: 'pointer',
        transition: 'all 0.18s',
        boxShadow: hov
          ? `0 0 24px ${workspace.color}18, 0 4px 20px ${THEME.shadow}`
          : `0 2px 8px ${THEME.shadow}`,
        position: 'relative',
        overflow: 'hidden',
      }}
    >
      {/* Top accent line */}
      <div
        style={{
          position: 'absolute',
          top: 0, left: 0, right: 0,
          height: 2,
          background: `linear-gradient(90deg, ${workspace.color}, transparent)`,
          opacity: hov ? 1 : 0.5,
          transition: 'opacity 0.18s',
        }}
      />

      <div style={{ display: 'flex', alignItems: 'flex-start', justifyContent: 'space-between', gap: 10, marginBottom: 8 }}>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div
            style={{
              fontSize: 13.5,
              fontWeight: 600,
              color: THEME.text,
              letterSpacing: '-0.01em',
              marginBottom: 3,
              overflow: 'hidden',
              textOverflow: 'ellipsis',
              whiteSpace: 'nowrap',
            }}
          >
            {workspace.name}
          </div>
          {workspace.description && (
            <div
              style={{
                fontSize: 11.5,
                color: THEME.textSub,
                lineHeight: 1.55,
                overflow: 'hidden',
                display: '-webkit-box',
                WebkitLineClamp: 2,
                WebkitBoxOrient: 'vertical',
              }}
            >
              {workspace.description}
            </div>
          )}
        </div>
        <div
          style={{
            width: 10,
            height: 10,
            borderRadius: '50%',
            background: workspace.color,
            boxShadow: `0 0 8px ${workspace.color}`,
            flexShrink: 0,
            marginTop: 3,
          }}
        />
      </div>

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginTop: 10 }}>
        <span style={{ fontSize: 10, color: THEME.textMuted, fontFamily: "'DM Mono', monospace" }}>
          {workspace.nodeCount ?? 0} nodes · {workspace.edgeCount ?? 0} edges
        </span>
        {workspace.updatedAt && (
          <span style={{ fontSize: 10, color: THEME.textMuted, marginLeft: 'auto' }}>
            {new Date(workspace.updatedAt).toLocaleDateString()}
          </span>
        )}
      </div>

      {/* Delete button on hover */}
      {hov && (
        <button
          onClick={(e) => { e.stopPropagation(); onDelete(workspace.id) }}
          style={{
            position: 'absolute', top: 10, right: 10,
            background: THEME.dangerDim,
            border: `1px solid ${THEME.danger}30`,
            color: THEME.danger,
            borderRadius: 5,
            width: 22, height: 22,
            fontSize: 11, cursor: 'pointer',
            display: 'flex', alignItems: 'center', justifyContent: 'center',
            fontFamily: 'inherit',
          }}
        >
          ✕
        </button>
      )}
    </div>
  )
}
