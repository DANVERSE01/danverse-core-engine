import { useState, useEffect, useRef, useCallback } from 'react'
import type { NodeKind } from '@/types'
import { NODE_DEFINITIONS, THEME } from '@/lib/constants'

// ─────────────────────────────────────────────────────────────────────────────
// Command Palette — ⌘K to add nodes quickly
// ─────────────────────────────────────────────────────────────────────────────

interface CommandPaletteProps {
  onAddNode: (kind: NodeKind) => void
  onClose: () => void
}

type Entry = { kind: NodeKind; label: string; description: string; icon: string; color: string }

const ENTRIES: Entry[] = Object.entries(NODE_DEFINITIONS).map(([kind, def]) => ({
  kind: kind as NodeKind,
  label: def.label,
  description: def.description,
  icon: def.icon,
  color: def.color,
}))

export function CommandPalette({ onAddNode, onClose }: CommandPaletteProps) {
  const [query, setQuery] = useState('')
  const [active, setActive] = useState(0)
  const inputRef = useRef<HTMLInputElement>(null)
  const listRef = useRef<HTMLDivElement>(null)

  const filtered = query
    ? ENTRIES.filter((e) =>
        e.label.toLowerCase().includes(query.toLowerCase()) ||
        e.description.toLowerCase().includes(query.toLowerCase())
      )
    : ENTRIES

  useEffect(() => {
    setTimeout(() => inputRef.current?.focus(), 0)
  }, [])

  useEffect(() => {
    setActive(0)
  }, [query])

  const scrollToActive = useCallback((idx: number) => {
    const el = listRef.current?.children[idx] as HTMLElement | undefined
    el?.scrollIntoView({ block: 'nearest' })
  }, [])

  const handleKey = (e: React.KeyboardEvent) => {
    if (e.key === 'Escape') { onClose(); return }
    if (e.key === 'ArrowDown') {
      e.preventDefault()
      const next = Math.min(active + 1, filtered.length - 1)
      setActive(next); scrollToActive(next)
    }
    if (e.key === 'ArrowUp') {
      e.preventDefault()
      const prev = Math.max(active - 1, 0)
      setActive(prev); scrollToActive(prev)
    }
    if (e.key === 'Enter' && filtered[active]) {
      onAddNode(filtered[active].kind)
      onClose()
    }
  }

  return (
    <div
      style={{
        position: 'fixed', inset: 0, zIndex: 8000,
        background: 'rgba(0,0,0,0.6)',
        backdropFilter: 'blur(6px)',
        display: 'flex', alignItems: 'flex-start', justifyContent: 'center',
        paddingTop: '20vh',
      }}
      onClick={onClose}
    >
      <div
        onClick={(e) => e.stopPropagation()}
        style={{
          width: 460,
          background: THEME.bgPanel,
          border: `1px solid ${THEME.border}`,
          borderRadius: 12,
          boxShadow: '0 24px 80px rgba(0,0,0,0.7)',
          overflow: 'hidden',
        }}
      >
        {/* Search input */}
        <div style={{ display: 'flex', alignItems: 'center', padding: '12px 16px', gap: 10, borderBottom: `1px solid ${THEME.border}` }}>
          <span style={{ fontSize: 13, color: THEME.textMuted }}>◈</span>
          <input
            ref={inputRef}
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            onKeyDown={handleKey}
            placeholder="Add node… (type to search)"
            style={{
              flex: 1, background: 'none', border: 'none', outline: 'none',
              color: THEME.text, fontSize: 13.5, fontFamily: 'inherit',
            }}
          />
          <kbd style={{ fontSize: 9.5, color: THEME.textMuted, background: THEME.bgInput, border: `1px solid ${THEME.border}`, borderRadius: 4, padding: '2px 6px', fontFamily: "'DM Mono', monospace" }}>
            ESC
          </kbd>
        </div>

        {/* Results */}
        <div ref={listRef} style={{ maxHeight: 360, overflowY: 'auto' }}>
          {filtered.length === 0 ? (
            <div style={{ padding: '24px 16px', textAlign: 'center', color: THEME.textMuted, fontSize: 12.5 }}>
              No matching node type
            </div>
          ) : (
            filtered.map((entry, i) => (
              <div
                key={entry.kind}
                onClick={() => { onAddNode(entry.kind); onClose() }}
                onMouseEnter={() => setActive(i)}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '9px 16px',
                  background: i === active ? THEME.bgHover : 'transparent',
                  cursor: 'pointer',
                  transition: 'background 0.1s',
                }}
              >
                <div
                  style={{
                    width: 32, height: 32, borderRadius: 7,
                    background: `${entry.color}18`,
                    border: `1px solid ${entry.color}40`,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    fontSize: 14, flexShrink: 0,
                  }}
                >
                  {entry.icon}
                </div>
                <div style={{ flex: 1, minWidth: 0 }}>
                  <div style={{ fontSize: 12.5, fontWeight: 600, color: entry.color, marginBottom: 1 }}>
                    {entry.label}
                  </div>
                  <div style={{ fontSize: 11, color: THEME.textMuted, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                    {entry.description}
                  </div>
                </div>
                {i === active && (
                  <kbd style={{ fontSize: 9, color: THEME.textMuted, background: THEME.bgInput, border: `1px solid ${THEME.border}`, borderRadius: 3, padding: '1px 5px', fontFamily: "'DM Mono', monospace", flexShrink: 0 }}>
                    ↵
                  </kbd>
                )}
              </div>
            ))
          )}
        </div>

        <div style={{ padding: '8px 16px', borderTop: `1px solid ${THEME.border}`, display: 'flex', gap: 14 }}>
          {[['↑↓', 'navigate'], ['↵', 'add node'], ['ESC', 'close']].map(([key, label]) => (
            <div key={key} style={{ display: 'flex', gap: 5, alignItems: 'center' }}>
              <kbd style={{ fontSize: 9, color: THEME.textMuted, background: THEME.bgInput, border: `1px solid ${THEME.border}`, borderRadius: 3, padding: '1px 5px', fontFamily: "'DM Mono', monospace" }}>{key}</kbd>
              <span style={{ fontSize: 10, color: THEME.textMuted }}>{label}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  )
}
