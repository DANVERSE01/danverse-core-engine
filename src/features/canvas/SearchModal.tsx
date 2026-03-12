import { useState, useEffect, useRef, useCallback, type KeyboardEvent as ReactKeyboardEvent, type MouseEvent as ReactMouseEvent, type ChangeEvent } from 'react'
import type { CanvasNode, ViewportState } from '@/types'
import { NODE_DEFINITIONS, THEME } from '@/lib/constants'
import { calculateFitView } from '@/lib/geometry'

// ─────────────────────────────────────────────────────────────────────────────
// Global Node Search  (Ctrl+Shift+F)
// Finds nodes by title, content, or tags. Click → pan+zoom to node, select it.
// ─────────────────────────────────────────────────────────────────────────────

interface SearchModalProps {
  nodes: CanvasNode[]
  canvasWidth: number
  canvasHeight: number
  onClose: () => void
  onJumpTo: (nodeId: string, viewport: ViewportState) => void
}

function scoreNode(node: CanvasNode, q: string): number {
  const lq = q.toLowerCase()
  const title   = ('title'   in node.data ? node.data.title   as string : '').toLowerCase()
  const content = ('content' in node.data ? node.data.content as string : '').toLowerCase()
  const tags    = ('tags'    in node.data ? (node.data.tags as string[]).join(' ') : '').toLowerCase()
  let score = 0
  if (title.startsWith(lq))   score += 40
  if (title.includes(lq))     score += 20
  if (content.includes(lq))   score += 10
  if (tags.includes(lq))      score += 8

  // Type-specific fields (Sprint 4)
  const data = node.data
  if ('expression'   in data && typeof (data as { expression: string }).expression   === 'string' && (data as { expression: string }).expression.toLowerCase().includes(lq))   score += 12
  if ('variableName' in data && typeof (data as { variableName: string }).variableName === 'string' && (data as { variableName: string }).variableName.toLowerCase().includes(lq)) score += 15
  if ('iterateOver'  in data && typeof (data as { iterateOver: string }).iterateOver   === 'string' && (data as { iterateOver: string }).iterateOver.toLowerCase().includes(lq))  score += 10
  if ('endpoint'     in data && typeof (data as { endpoint: string }).endpoint         === 'string' && (data as { endpoint: string }).endpoint.toLowerCase().includes(lq))         score += 8
  if ('service'      in data && typeof (data as { service: string }).service           === 'string' && (data as { service: string }).service.toLowerCase().includes(lq))           score += 10
  if ('schedule'     in data && typeof (data as { schedule: string }).schedule         === 'string' && (data as { schedule: string }).schedule.toLowerCase().includes(lq))         score += 8

  return score
}

function highlight(text: string, q: string): string {
  if (!q || !text) return text
  try {
    const esc = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&')
    return text.replace(new RegExp(`(${esc})`, 'gi'), '❮$1❯')
  } catch { return text }
}

export function SearchModal({ nodes, canvasWidth, canvasHeight, onClose, onJumpTo }: SearchModalProps) {
  const [query,  setQuery]  = useState('')
  const [active, setActive] = useState(0)
  const inputRef  = useRef<HTMLInputElement>(null)
  const listRef   = useRef<HTMLDivElement>(null)

  useEffect(() => { setTimeout(() => inputRef.current?.focus(), 0) }, [])

  const filtered = query.trim()
    ? nodes
        .map((n) => ({ node: n, score: scoreNode(n, query) }))
        .filter((r) => r.score > 0)
        .sort((a, b) => b.score - a.score)
        .map((r) => r.node)
    : nodes.slice(0, 12)

  useEffect(() => { setActive(0) }, [query])

  const jumpTo = useCallback((node: CanvasNode) => {
    const ZOOM = 1.1
    const def  = NODE_DEFINITIONS[node.type]
    const nw   = node.width  ?? def?.defaultWidth  ?? 220
    const nh   = node.height ?? def?.defaultHeight ?? 130

    // Compute viewport that centres this single node
    const result = calculateFitView([node], canvasWidth, canvasHeight)
    const viewport: ViewportState = result ?? {
      zoom: ZOOM,
      pan: {
        x: canvasWidth  / 2 - (node.x + nw / 2) * ZOOM,
        y: canvasHeight / 2 - (node.y + nh / 2) * ZOOM,
      },
    }
    onJumpTo(node.id, { ...viewport, zoom: Math.min(viewport.zoom, 1.4) })
    onClose()
  }, [canvasWidth, canvasHeight, onJumpTo, onClose])

  const handleKey = (e: ReactKeyboardEvent) => {
    if (e.key === 'ArrowDown') { e.preventDefault(); setActive((a) => Math.min(a + 1, filtered.length - 1)) }
    if (e.key === 'ArrowUp')   { e.preventDefault(); setActive((a) => Math.max(a - 1, 0)) }
    if (e.key === 'Enter')     { if (filtered[active]) jumpTo(filtered[active]) }
    if (e.key === 'Escape')    { onClose() }
  }

  useEffect(() => {
    const el = listRef.current?.children[active] as HTMLElement | undefined
    el?.scrollIntoView({ block: 'nearest' })
  }, [active])

  return (
    <div
      onClick={onClose}
      style={{
        position: 'fixed', inset: 0,
        background: 'rgba(0,0,0,0.6)',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        paddingTop: '12vh', zIndex: 9000,
        backdropFilter: 'blur(4px)',
      }}
    >
      <div
        onClick={(e: ReactMouseEvent) => e.stopPropagation()}
        style={{
          width: 520,
          background: 'rgba(8,10,20,0.98)',
          border: `1px solid ${THEME.border}`,
          borderRadius: 14,
          boxShadow: `0 24px 64px rgba(0,0,0,0.8), 0 0 0 1px rgba(0,229,180,0.06)`,
          overflow: 'hidden',
        }}
      >
        {/* Search input */}
        <div style={{
          display: 'flex', alignItems: 'center', gap: 10,
          padding: '0 16px', borderBottom: `1px solid ${THEME.border}`,
          height: 52,
        }}>
          <span style={{ fontSize: 15, color: THEME.textMuted, flexShrink: 0 }}>⌕</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e: ChangeEvent<HTMLInputElement>) => setQuery(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Search nodes by title, content, or tag…"
            style={{
              flex: 1, background: 'none', border: 'none', outline: 'none',
              color: THEME.text, fontSize: 14, fontFamily: 'inherit',
            }}
          />
          <kbd style={{
            fontSize: 9, color: THEME.textMuted, background: THEME.bgInput,
            border: `1px solid ${THEME.border}`, borderRadius: 4, padding: '2px 6px',
            fontFamily: "'DM Mono', monospace",
          }}>ESC</kbd>
        </div>

        {/* Results */}
        <div ref={listRef} style={{ maxHeight: 380, overflowY: 'auto' }}>
          {filtered.length === 0 ? (
            <div style={{ padding: '32px 20px', textAlign: 'center', color: THEME.textMuted, fontSize: 13 }}>
              No nodes match "{query}"
            </div>
          ) : (
            filtered.map((node, i) => {
              const def     = NODE_DEFINITIONS[node.type]
              const title   = 'title'   in node.data ? (node.data.title   as string) : def?.label ?? ''
              const content = 'content' in node.data ? (node.data.content as string) : ''
              const tags    = 'tags'    in node.data ? (node.data.tags    as string[]) : []
              const isActive = i === active
              const hlTitle  = highlight(title,   query)
              const hlBody   = highlight(content.slice(0, 100), query)

              return (
                <div
                  key={node.id}
                  onClick={() => jumpTo(node)}
                  onMouseEnter={() => setActive(i)}
                  style={{
                    display: 'flex', alignItems: 'flex-start', gap: 12,
                    padding: '11px 16px',
                    background: isActive ? `${THEME.accent}0c` : 'transparent',
                    borderLeft: `2px solid ${isActive ? def?.color ?? THEME.accent : 'transparent'}`,
                    cursor: 'pointer', transition: 'background 0.1s',
                  }}
                >
                  <div style={{
                    width: 28, height: 28, borderRadius: 7, flexShrink: 0,
                    background: `${def?.color ?? THEME.accent}20`,
                    border: `1px solid ${def?.color ?? THEME.accent}30`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 12, marginTop: 1,
                  }}>
                    {def?.icon ?? '◈'}
                  </div>

                  <div style={{ flex: 1, minWidth: 0 }}>
                    <div style={{
                      fontSize: 12.5, fontWeight: 600,
                      color: isActive ? THEME.text : THEME.textSub,
                      marginBottom: 2, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                    }}>
                      {hlTitle.split('❮').map((part, pi) => {
                        const [match, rest] = part.split('❯')
                        if (pi === 0) return <span key={pi}>{part}</span>
                        return <span key={pi}><mark style={{ background: `${THEME.accent}30`, color: THEME.accent, borderRadius: 2, padding: '0 1px' }}>{match}</mark>{rest}</span>
                      })}
                    </div>
                    {content && (
                      <div style={{ fontSize: 11, color: THEME.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', lineHeight: 1.5 }}>
                        {hlBody.split('❮').map((part, pi) => {
                          const [match, rest] = part.split('❯')
                          if (pi === 0) return <span key={pi}>{part}</span>
                          return <span key={pi}><mark style={{ background: `${THEME.accent}30`, color: THEME.accent, borderRadius: 2, padding: '0 1px' }}>{match}</mark>{rest}</span>
                        })}
                      </div>
                    )}
                    {tags.length > 0 && (
                      <div style={{ display: 'flex', gap: 4, marginTop: 4, flexWrap: 'wrap' }}>
                        {tags.slice(0, 4).map((t) => (
                          <span key={t} style={{
                            fontSize: 9, color: def?.color ?? THEME.accent,
                            background: `${def?.color ?? THEME.accent}15`,
                            borderRadius: 3, padding: '1px 5px',
                            fontFamily: "'DM Mono', monospace",
                          }}>{t}</span>
                        ))}
                      </div>
                    )}
                  </div>

                  <span style={{ fontSize: 9, color: THEME.textMuted, fontFamily: "'DM Mono', monospace", flexShrink: 0, marginTop: 3, textTransform: 'uppercase' }}>
                    {def?.label ?? node.type}
                  </span>
                </div>
              )
            })
          )}
        </div>

        {/* Footer */}
        <div style={{
          padding: '8px 16px', borderTop: `1px solid ${THEME.border}`,
          display: 'flex', gap: 16, alignItems: 'center',
        }}>
          {[['↑↓', 'navigate'], ['↵', 'jump to'], ['esc', 'close']].map(([key, label]) => (
            <div key={key} style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
              <kbd style={{ fontSize: 9, color: THEME.textMuted, background: THEME.bgInput, border: `1px solid ${THEME.border}`, borderRadius: 3, padding: '2px 5px', fontFamily: "'DM Mono', monospace" }}>{key}</kbd>
              <span style={{ fontSize: 10, color: THEME.textMuted }}>{label}</span>
            </div>
          ))}
          <span style={{ marginLeft: 'auto', fontSize: 10, color: THEME.textMuted }}>
            {filtered.length} result{filtered.length !== 1 ? 's' : ''}
          </span>
        </div>
      </div>
    </div>
  )
}
