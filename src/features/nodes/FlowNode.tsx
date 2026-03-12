import { useState, useEffect, useRef, type MouseEvent as ReactMouseEvent } from 'react'
import type { CanvasNode, PortDataType, ImageNodeData } from '@/types'
import { NODE_DEFINITIONS, THEME } from '@/lib/constants'
import { Tag } from '@/components/ui/Tag'
import { Port } from './Port'
import { useWorkspaceStore } from '@/stores/workspaceStore'

const HEADER_HEIGHT = 40
const COLLAPSED_HEIGHT = HEADER_HEIGHT

interface FlowNodeProps {
  node: CanvasNode
  selected: boolean
  onMouseDown: (e: ReactMouseEvent, id: string) => void
  onPortMouseDown: (e: ReactMouseEvent, nodeId: string, portId: string, isOutput: boolean, portType: PortDataType) => void
  onDelete: (id: string) => void
  onContentChange: (id: string, content: string) => void
  connActive: boolean
  connFromType: PortDataType
}

export function FlowNode({ node, selected, onMouseDown, onPortMouseDown, onDelete, onContentChange, connActive, connFromType }: FlowNodeProps) {
  const def = NODE_DEFINITIONS[node.type]
  const { toggleNodeLock, toggleNodeCollapse } = useWorkspaceStore()

  const [hov,          setHov]         = useState(false)
  const [editing,      setEditing]     = useState(false)
  const [draftContent, setDraft]       = useState('')
  const [animateIn,    setAnimateIn]   = useState(!!node._animateIn)
  const taRef = useRef<HTMLTextAreaElement>(null)

  useEffect(() => {
    if (animateIn) {
      const t = setTimeout(() => setAnimateIn(false), 300)
      return () => clearTimeout(t)
    }
  }, [animateIn])

  useEffect(() => {
    if (editing) {
      setDraft('content' in node.data ? (node.data.content as string) : '')
      setTimeout(() => taRef.current?.focus(), 0)
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [editing])

  if (!def || def.isContainer) return null

  const title    = 'title'   in node.data ? (node.data.title   as string)   : def.label
  const content  = 'content' in node.data ? (node.data.content as string)   : ''
  const tags     = ('tags'   in node.data ? (node.data.tags    as string[]) : []) || []
  const imageUrl = node.type === 'image' ? (node.data as ImageNodeData).imageUrl : undefined

  const collapsed = !!node.collapsed
  const locked    = !!node.locked
  const h = collapsed ? COLLAPSED_HEIGHT : (node.height ?? def.defaultHeight)
  const w = node.width ?? def.defaultWidth
  const nodeColor = def.color

  const portYs = (ports: typeof def.inputs) =>
    ports.map((_, i) => {
      const usableH = h - HEADER_HEIGHT
      return HEADER_HEIGHT + (usableH / (ports.length + 1)) * (i + 1)
    })
  const inputPortYs  = collapsed ? [] : portYs(def.inputs)
  const outputPortYs = collapsed ? portYs(def.outputs).map(() => h / 2) : portYs(def.outputs)

  const hasImage  = !!imageUrl && !collapsed
  const bodyH     = h - HEADER_HEIGHT
  const imageH    = hasImage ? Math.min(bodyH - 40, 100) : 0
  const maxLines  = Math.max(1, Math.floor((bodyH - imageH - 52) / 19))

  const handleHeaderDblClick = (e: ReactMouseEvent) => {
    e.stopPropagation()
    if (locked) return
    toggleNodeCollapse(node.id)
  }

  const handleBodyDblClick = () => {
    if (!editing && !locked && !collapsed) setEditing(true)
  }

  return (
    <div
      role="button"
      aria-label={`${def.label} node: ${title}${locked ? ' (locked)' : ''}${node.collapsed ? ' (collapsed)' : ''}`}
      aria-selected={selected}
      tabIndex={0}
      onKeyDown={(e) => {
        if ((e.key === 'Delete' || e.key === 'Backspace') && !editing) {
          e.stopPropagation(); onDelete(node.id)
        }
        if (e.key === 'F2') setEditing(true)
      }}
      onMouseDown={(e) => { if (!locked) { onMouseDown(e, node.id) } else { e.stopPropagation() } }}
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      onDoubleClick={handleBodyDblClick}
      className={animateIn ? 'node-enter' : undefined}
      style={{
        position: 'absolute',
        left: node.x, top: node.y,
        width: w, height: h,
        background: THEME.bgCard,
        border: `1px solid ${selected ? nodeColor : locked ? `${nodeColor}40` : hov ? THEME.borderHover : THEME.border}`,
        borderRadius: 10,
        boxShadow: selected
          ? `0 0 0 2px ${nodeColor}30, 0 0 24px ${def.glow}, 0 8px 32px ${THEME.shadow}`
          : locked
            ? `0 0 0 1px ${nodeColor}20, 0 4px 16px ${THEME.shadow}`
            : `0 4px 16px ${THEME.shadow}`,
        cursor: locked ? 'not-allowed' : 'grab',
        userSelect: 'none',
        overflow: 'hidden',
        backdropFilter: 'blur(12px)',
        transition: 'border-color 0.15s, box-shadow 0.15s, height 0.18s cubic-bezier(0.4,0,0.2,1)',
        opacity: locked ? 0.85 : 1,
      }}
    >
      {/* ── Header ── */}
      <div
        onDoubleClick={handleHeaderDblClick}
        style={{
          height: HEADER_HEIGHT,
          display: 'flex', alignItems: 'center', gap: 8,
          padding: '0 10px 0 12px',
          borderBottom: collapsed ? 'none' : `1px solid ${THEME.borderSub}`,
          background: `linear-gradient(135deg, ${nodeColor}18 0%, transparent 60%)`,
          position: 'relative', flexShrink: 0,
          cursor: 'pointer',
        }}
      >
        <span style={{ fontSize: 13, lineHeight: 1, flexShrink: 0 }}>{def.icon}</span>
        <span style={{
          fontSize: 10, fontWeight: 700, letterSpacing: '0.08em',
          color: nodeColor, flex: 1, overflow: 'hidden', textOverflow: 'ellipsis',
          whiteSpace: 'nowrap', textTransform: 'uppercase',
          fontFamily: "'DM Mono', monospace",
        }}>
          {title}
        </span>

        {/* Action buttons */}
        <div style={{ display: 'flex', gap: 2, opacity: hov || selected ? 1 : 0, transition: 'opacity 0.15s', alignItems: 'center' }}>
          {/* Collapse toggle */}
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); toggleNodeCollapse(node.id) }}
            title={collapsed ? 'Expand (double-click header)' : 'Collapse'}
            style={{ background: 'none', border: 'none', color: THEME.textMuted, cursor: 'pointer', padding: '2px 4px', fontSize: 10, lineHeight: 1, fontFamily: 'inherit', display: 'flex', alignItems: 'center' }}
          >
            {collapsed ? '▿' : '▵'}
          </button>

          {/* Lock toggle */}
          <button
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); toggleNodeLock(node.id) }}
            title={locked ? 'Unlock node' : 'Lock node position'}
            className={locked ? 'node-locked-indicator' : undefined}
            style={{ background: 'none', border: 'none', color: locked ? nodeColor : THEME.textMuted, cursor: 'pointer', padding: '2px 4px', fontSize: 9, lineHeight: 1, fontFamily: 'inherit' }}
          >
            {locked ? '⊠' : '⊡'}
          </button>

          {!locked && !collapsed && (
            <button
              onMouseDown={(e) => e.stopPropagation()}
              onClick={(e) => { e.stopPropagation(); setEditing(true) }}
              style={{ background: 'none', border: 'none', color: THEME.textMuted, cursor: 'pointer', padding: '2px 4px', fontSize: 11, lineHeight: 1, fontFamily: 'inherit' }}
            >
              ✎
            </button>
          )}

          <button
            onMouseDown={(e) => e.stopPropagation()}
            onClick={(e) => { e.stopPropagation(); if (!locked) onDelete(node.id) }}
            style={{ background: 'none', border: 'none', color: THEME.textMuted, cursor: locked ? 'not-allowed' : 'pointer', padding: '2px 4px', fontSize: 10, lineHeight: 1, fontFamily: 'inherit', opacity: locked ? 0.4 : 1 }}
          >
            ✕
          </button>
        </div>

        {/* Accent underline */}
        <div style={{ position: 'absolute', right: 8, bottom: -1, width: 32, height: 2, background: `linear-gradient(90deg, transparent, ${nodeColor})`, borderRadius: 1 }} />

        {/* Collapsed summary badge */}
        {collapsed && content && (
          <div style={{ position: 'absolute', bottom: -1, left: 12, right: 8, height: 1, background: `linear-gradient(90deg, ${nodeColor}40, transparent)` }} />
        )}
      </div>

      {/* ── Body (hidden when collapsed) ── */}
      {!collapsed && (
        <div style={{ padding: '10px 12px', height: bodyH, overflow: 'hidden', position: 'relative' }}>
          {hasImage && !editing && (
            <div style={{ marginBottom: 8, borderRadius: 5, overflow: 'hidden', height: imageH, flexShrink: 0 }}>
              <img
                src={imageUrl}
                alt={('altText' in node.data ? node.data.altText as string : '') || 'Image'}
                style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
              />
            </div>
          )}

          {editing ? (
            <textarea
              ref={taRef}
              value={draftContent}
              onChange={(e) => setDraft(e.target.value)}
              onBlur={() => { setEditing(false); onContentChange(node.id, draftContent) }}
              onKeyDown={(e) => {
                // Ctrl+S / Cmd+S: save immediately without needing to blur
                if ((e.ctrlKey || e.metaKey) && e.key === 's') {
                  e.preventDefault()
                  e.stopPropagation()
                  setEditing(false)
                  onContentChange(node.id, draftContent)
                }
              }}
              onMouseDown={(e) => e.stopPropagation()}
              style={{
                width: '100%',
                height: hasImage ? bodyH - imageH - 12 : '100%',
                background: 'rgba(255,255,255,0.03)',
                border: draftContent !== content
                  ? '1px solid rgba(245,158,11,0.5)'   // amber dot = unsaved changes
                  : `1px solid ${nodeColor}50`,
                borderRadius: 5,
                color: THEME.text, fontSize: 11.5, lineHeight: 1.6,
                padding: '6px 8px', resize: 'none',
                fontFamily: 'inherit', outline: 'none', boxSizing: 'border-box',
              }}
            />
          ) : (
            <div style={{
              fontSize: 11.5,
              color: content ? THEME.textSub : THEME.textMuted,
              lineHeight: 1.65, overflow: 'hidden',
              display: '-webkit-box', WebkitLineClamp: maxLines, WebkitBoxOrient: 'vertical',
              fontStyle: content ? 'normal' : 'italic',
            }}>
              {content || 'Double-click to edit…'}
            </div>
          )}

          {!editing && tags.length > 0 && (
            <div style={{ position: 'absolute', bottom: 8, left: 12, right: 12, display: 'flex', gap: 4, flexWrap: 'wrap' }}>
              {tags.slice(0, 3).map((tag) => (
                <Tag key={tag} label={tag} color={nodeColor} />
              ))}
            </div>
          )}
        </div>
      )}

      {/* ── Ports (inputs hidden when collapsed) ── */}
      {!collapsed && def.inputs.map((port, i) => (
        <Port key={port.id} nodeId={node.id} port={port} isOutput={false}
          positionY={inputPortYs[i]} onMouseDown={onPortMouseDown}
          connActive={connActive} connFromType={connFromType} />
      ))}
      {def.outputs.map((port, i) => (
        <Port key={port.id} nodeId={node.id} port={port} isOutput={true}
          positionY={outputPortYs[i]} onMouseDown={onPortMouseDown}
          connActive={connActive} connFromType={connFromType} />
      ))}
    </div>
  )
}
