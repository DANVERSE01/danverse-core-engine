import { useState } from 'react'
import type { NodeKind } from '@/types'
import { NODE_DEFINITIONS, THEME } from '@/lib/constants'
import { Divider } from '@/components/ui/Divider'

interface NodePaletteProps {
  onAddNode: (kind: NodeKind) => void
  onCommandPalette: () => void
}

const AUTOMATION_KINDS: NodeKind[] = ['trigger', 'connector', 'webhook']
const LOGIC_KINDS:      NodeKind[] = ['condition', 'loop', 'variable']

export function NodePalette({ onAddNode, onCommandPalette }: NodePaletteProps) {
  const [hovKind,    setHovKind]    = useState<NodeKind | 'cmd' | null>(null)
  const [query,      setQuery]      = useState('')
  const [showSearch, setShowSearch] = useState(false)

  const allEntries      = Object.entries(NODE_DEFINITIONS) as [NodeKind, typeof NODE_DEFINITIONS[NodeKind]][]
  const flowEntries     = allEntries.filter(([k, def]) => !def.isContainer && !AUTOMATION_KINDS.includes(k) && !LOGIC_KINDS.includes(k))
  const autoEntries     = allEntries.filter(([k]) => AUTOMATION_KINDS.includes(k))
  const logicEntries    = allEntries.filter(([k]) => LOGIC_KINDS.includes(k))
  const containerEntries = allEntries.filter(([, def]) => def.isContainer)

  // Search filter: match label or description
  const searchResults = query.trim().length > 0
    ? allEntries.filter(([, def]) =>
        def.label.toLowerCase().includes(query.toLowerCase()) ||
        def.description.toLowerCase().includes(query.toLowerCase())
      )
    : null

  const PaletteItem = ({ kind, def }: { kind: NodeKind; def: typeof NODE_DEFINITIONS[NodeKind] }) => {
    const isHov = hovKind === kind
    return (
      <div
        role="button"
        aria-label={`Add ${def.label} node — ${def.description}`}
        tabIndex={0}
        onKeyDown={(e) => { if (e.key === 'Enter' || e.key === ' ') { e.preventDefault(); onAddNode(kind) } }}
        onMouseEnter={() => setHovKind(kind)}
        onMouseLeave={() => setHovKind(null)}
        onClick={() => { onAddNode(kind); setQuery(''); setShowSearch(false) }}
        title={`${def.label} — ${def.description}`}
        style={{
          width: showSearch ? '100%' : 48,
          display: 'flex',
          flexDirection: showSearch ? 'row' : 'column',
          alignItems: 'center',
          justifyContent: showSearch ? 'flex-start' : 'center',
          gap: showSearch ? 8 : 4,
          padding: showSearch ? '6px 10px' : '7px 0',
          borderRadius: 8,
          cursor: 'pointer',
          background: isHov ? `${def.color}14` : 'transparent',
          border: `1px solid ${isHov ? `${def.color}50` : 'transparent'}`,
          transition: 'all 0.15s',
          boxShadow: isHov ? `0 0 14px ${def.glow}` : 'none',
        }}
      >
        <span style={{ fontSize: 15, lineHeight: 1, color: isHov ? def.color : THEME.textMuted, flexShrink: 0 }}>
          {def.icon}
        </span>
        <span style={{
          fontSize: showSearch ? 11.5 : 8.5,
          letterSpacing: showSearch ? 0 : '0.04em',
          lineHeight: 1,
          color: isHov ? def.color : THEME.textMuted,
          fontFamily: showSearch ? 'inherit' : "'DM Mono', monospace",
          transition: 'color 0.15s',
          fontWeight: showSearch ? 500 : 400,
        }}>
          {showSearch ? def.label : def.label.toUpperCase().slice(0, 5)}
        </span>
        {showSearch && (
          <span style={{ fontSize: 9.5, color: THEME.textMuted, marginLeft: 'auto', textAlign: 'right', maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {def.description.slice(0, 30)}
          </span>
        )}
      </div>
    )
  }

  const SectionLabel = ({ label }: { label: string }) => (
    <div style={{
      fontSize: 8, color: THEME.textMuted, letterSpacing: '0.1em',
      fontFamily: "'DM Mono', monospace", textTransform: 'uppercase',
      padding: showSearch ? '4px 10px 2px' : '4px 0 2px',
      width: '100%', textAlign: showSearch ? 'left' : 'center',
    }}>
      {label}
    </div>
  )

  return (
    <div style={{
      width: showSearch ? 220 : 64,
      background: THEME.bgPanel,
      borderRight: `1px solid ${THEME.border}`,
      display: 'flex', flexDirection: 'column',
      alignItems: 'center', gap: 0,
      overflowY: 'auto', overflowX: 'hidden',
      flexShrink: 0,
      transition: 'width 0.2s ease',
    }}>

      {/* ── Search toggle ── */}
      <div style={{ padding: '10px 8px 6px', width: '100%', display: 'flex', justifyContent: 'center' }}>
        {showSearch ? (
          <div style={{ display: 'flex', gap: 4, width: '100%', padding: '0 4px' }}>
            <input
              autoFocus
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Escape') { setShowSearch(false); setQuery('') }
                if (e.key === 'Enter' && searchResults?.length === 1) {
                  onAddNode(searchResults[0][0]); setQuery(''); setShowSearch(false)
                }
              }}
              placeholder="Search nodes…"
              aria-label="Search node types"
              style={{
                flex: 1, height: 28, borderRadius: 6,
                background: THEME.bgInput, border: `1px solid ${THEME.border}`,
                color: THEME.text, fontSize: 11, padding: '0 8px',
                outline: 'none', fontFamily: 'inherit',
              }}
            />
            <button
              onClick={() => { setShowSearch(false); setQuery('') }}
              aria-label="Close search"
              style={{ height: 28, width: 28, borderRadius: 6, border: 'none', background: 'transparent', color: THEME.textMuted, cursor: 'pointer' }}
            >✕</button>
          </div>
        ) : (
          <div
            role="button"
            aria-label="Search node types"
            tabIndex={0}
            onClick={() => setShowSearch(true)}
            onKeyDown={(e) => { if (e.key === 'Enter') setShowSearch(true) }}
            title="Search nodes"
            style={{
              width: 40, height: 28, borderRadius: 6,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: THEME.bgInput, border: `1px solid ${THEME.border}`,
              cursor: 'pointer', color: THEME.textMuted, fontSize: 13,
            }}
          >
            ⌕
          </div>
        )}
      </div>

      <div style={{ padding: showSearch ? '0 4px' : '0 8px', width: '100%', display: 'flex', flexDirection: 'column', alignItems: showSearch ? 'stretch' : 'center', gap: 2, flex: 1 }}>

        {/* ── Search results mode ── */}
        {searchResults !== null ? (
          searchResults.length > 0
            ? searchResults.map(([kind, def]) => <PaletteItem key={kind} kind={kind} def={def} />)
            : <div style={{ fontSize: 10, color: THEME.textMuted, textAlign: 'center', padding: '12px 0' }}>No match</div>
        ) : (
          <>
            <SectionLabel label="Core" />
            {flowEntries.filter(([, d]) => !d.isContainer).map(([kind, def]) => (
              <PaletteItem key={kind} kind={kind} def={def} />
            ))}

            <Divider style={{ margin: '6px 0', width: '80%' }} />
            <SectionLabel label="Logic" />
            {logicEntries.map(([kind, def]) => (
              <PaletteItem key={kind} kind={kind} def={def} />
            ))}

            <Divider style={{ margin: '6px 0', width: '80%' }} />
            <SectionLabel label="Auto" />
            {autoEntries.map(([kind, def]) => (
              <PaletteItem key={kind} kind={kind} def={def} />
            ))}

            {containerEntries.length > 0 && (
              <>
                <Divider style={{ margin: '6px 0', width: '80%' }} />
                <SectionLabel label="Group" />
                {containerEntries.map(([kind, def]) => (
                  <PaletteItem key={kind} kind={kind} def={def} />
                ))}
              </>
            )}
          </>
        )}

        {/* ── Command Palette shortcut ── */}
        <div style={{ marginTop: 'auto', paddingBottom: 8 }}>
          <Divider style={{ margin: '6px 0', width: '80%' }} />
          <div
            role="button"
            aria-label="Open command palette"
            tabIndex={0}
            onMouseEnter={() => setHovKind('cmd')}
            onMouseLeave={() => setHovKind(null)}
            onClick={onCommandPalette}
            onKeyDown={(e) => { if (e.key === 'Enter') onCommandPalette() }}
            title="Command Palette ⌘K"
            style={{
              width: showSearch ? '100%' : 48,
              height: 36,
              display: 'flex', alignItems: 'center', justifyContent: 'center', gap: 6,
              borderRadius: 8, cursor: 'pointer',
              background: hovKind === 'cmd' ? THEME.bgHover : 'transparent',
              border: `1px solid ${hovKind === 'cmd' ? THEME.borderHover : 'transparent'}`,
              transition: 'all 0.15s',
            }}
          >
            <span style={{ fontSize: 13, color: hovKind === 'cmd' ? THEME.text : THEME.textMuted }}>⌘</span>
            {showSearch && <span style={{ fontSize: 10, color: THEME.textMuted }}>Command</span>}
          </div>
        </div>
      </div>
    </div>
  )
}
