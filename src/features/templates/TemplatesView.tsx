import { useState } from 'react'
import type { WorkspaceTemplate, TemplateComplexity } from '@/types'
import { THEME, NODE_DEFINITIONS } from '@/lib/constants'
import { ALL_TEMPLATES } from './templates'
import { IconBtn } from '@/components/ui/IconBtn'
import { Tag } from '@/components/ui/Tag'

interface TemplatesViewProps {
  onUse: (template: WorkspaceTemplate) => void
  onClose: () => void
}

const COMPLEXITY_COLORS: Record<TemplateComplexity, string> = {
  Starter: '#34d399',
  Intermediate: '#f59e0b',
  Advanced: '#f472b6',
}

type CategoryFilter = 'All' | 'Creative' | 'Automation'
const FILTERS: Array<'All' | TemplateComplexity> = ['All', 'Starter', 'Intermediate', 'Advanced']
const CAT_FILTERS: CategoryFilter[] = ['All', 'Creative', 'Automation']

export function TemplatesView({ onUse, onClose }: TemplatesViewProps) {
  const [search, setSearch] = useState('')
  const [filter, setFilter] = useState<'All' | TemplateComplexity>('All')
  const [catFilter, setCatFilter] = useState<CategoryFilter>('All')
  const [preview, setPreview] = useState<WorkspaceTemplate | null>(null)

  const filtered = ALL_TEMPLATES.filter((t) => {
    const matchSearch =
      !search ||
      t.name.toLowerCase().includes(search.toLowerCase()) ||
      t.description.toLowerCase().includes(search.toLowerCase())
    const matchFilter = filter === 'All' || t.complexity === filter
    const isAuto = t.tags.includes('automation') || t.tags.includes('n8n') || t.tags.includes('MCP')
    const matchCat = catFilter === 'All' || (catFilter === 'Automation' ? isAuto : !isAuto)
    return matchSearch && matchFilter && matchCat
  })

  return (
    <div
      style={{
        position: 'fixed',
        inset: 0,
        zIndex: 8000,
        background: THEME.overlay,
        backdropFilter: 'blur(4px)',
        display: 'flex',
        alignItems: 'flex-start',
        justifyContent: 'center',
        paddingTop: 40,
        overflowY: 'auto',
      }}
    >
      <div
        style={{
          background: THEME.bgPanel,
          border: `1px solid ${THEME.border}`,
          borderRadius: 16,
          width: 720,
          maxWidth: 'calc(100vw - 40px)',
          marginBottom: 40,
          overflow: 'hidden',
          boxShadow: '0 24px 80px rgba(0,0,0,0.6)',
        }}
        onClick={(e) => e.stopPropagation()}
      >
        {/* Header */}
        <div style={{ padding: '20px 24px', borderBottom: `1px solid ${THEME.border}`, display: 'flex', alignItems: 'center', gap: 12 }}>
          <div style={{ flex: 1 }}>
            <div style={{ fontSize: 16, fontWeight: 700, color: THEME.text, letterSpacing: '-0.02em', marginBottom: 2 }}>
              Workspace Templates
            </div>
            <div style={{ fontSize: 12, color: THEME.textSub }}>
              Start from a proven workflow — {ALL_TEMPLATES.length} templates
            </div>
          </div>
          <IconBtn icon="✕" onClick={onClose} />
        </div>

        {/* Filters */}
        <div style={{ padding: '14px 24px', borderBottom: `1px solid ${THEME.border}`, display: 'flex', gap: 10, alignItems: 'center' }}>
          <input
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            placeholder="Search templates…"
            style={{ flex: 1, background: THEME.bgInput, border: `1px solid ${THEME.border}`, borderRadius: 7, color: THEME.text, fontSize: 12.5, padding: '7px 12px', outline: 'none', fontFamily: 'inherit' }}
          />
          <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap' }}>
            {CAT_FILTERS.map((f) => (
              <button key={'cat-' + f} onClick={() => setCatFilter(f)} style={{ padding: '5px 10px', borderRadius: 6, fontSize: 11, fontWeight: 600, cursor: 'pointer', border: `1px solid ${catFilter === f ? '#F59E0B' : THEME.border}`, background: catFilter === f ? 'rgba(245,158,11,0.12)' : 'transparent', color: catFilter === f ? '#F59E0B' : THEME.textSub, transition: 'all 0.15s', fontFamily: 'inherit' }}>
                {f === 'Automation' ? '⚡ ' : ''}{f}
              </button>
            ))}
            <div style={{ width: 1, background: THEME.border, margin: '0 4px' }} />
            {FILTERS.map((f) => (
              <button key={f} onClick={() => setFilter(f)} style={{ padding: '5px 10px', borderRadius: 6, fontSize: 11, fontWeight: 500, cursor: 'pointer', border: `1px solid ${filter === f ? THEME.accent : THEME.border}`, background: filter === f ? THEME.accentDim : 'transparent', color: filter === f ? THEME.accent : THEME.textSub, transition: 'all 0.15s', fontFamily: 'inherit' }}>
                {f}
              </button>
            ))}
          </div>
        </div>

        {/* Grid */}
        <div style={{ padding: '20px 24px', display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 14 }}>
          {filtered.map((tmpl) => (
            <TemplateCard key={tmpl.id} template={tmpl} onUse={onUse} onPreview={setPreview} />
          ))}
          {filtered.length === 0 && (
            <div style={{ gridColumn: '1 / -1', textAlign: 'center', padding: 40, color: THEME.textMuted, fontSize: 13 }}>
              No templates match your search
            </div>
          )}
        </div>
      </div>

      {/* Template Preview Modal */}
      {preview && (
        <div
          style={{ position: 'fixed', inset: 0, zIndex: 9500, background: 'rgba(0,0,0,0.85)', backdropFilter: 'blur(8px)', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          onClick={() => setPreview(null)}
        >
          <div
            style={{ background: THEME.bgCard, border: `1px solid ${THEME.border}`, borderRadius: 14, padding: 28, maxWidth: 520, width: '90vw', maxHeight: '80vh', overflowY: 'auto', position: 'relative' }}
            onClick={(e) => e.stopPropagation()}
          >
            <button onClick={() => setPreview(null)} style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', color: THEME.textMuted, cursor: 'pointer', fontSize: 18 }}>✕</button>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 16 }}>
              <div style={{ width: 10, height: 10, borderRadius: '50%', background: preview.color, flexShrink: 0 }} />
              <div>
                <div style={{ fontSize: 16, fontWeight: 700, color: THEME.text }}>{preview.name}</div>
                <div style={{ fontSize: 11, color: THEME.textMuted, marginTop: 2 }}>{preview.description}</div>
              </div>
            </div>
            <div style={{ marginBottom: 16 }}>
              <div style={{ fontSize: 9.5, color: THEME.textMuted, letterSpacing: '0.1em', fontFamily: "'DM Mono', monospace", marginBottom: 8 }}>NODES IN THIS TEMPLATE</div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {(() => {
                  try {
                    const ws = preview.makeWorkspace()
                    return ws.nodes.filter((n) => n.type !== 'group').map((node) => {
                      const def = NODE_DEFINITIONS[node.type]
                      return (
                        <div key={node.id} style={{ display: 'flex', alignItems: 'center', gap: 8, padding: '5px 10px', background: `${def?.color ?? THEME.textMuted}08`, border: `1px solid ${def?.color ?? THEME.border}20`, borderRadius: 6 }}>
                          <span style={{ fontSize: 13 }}>{def?.icon}</span>
                          <span style={{ fontSize: 11, color: def?.color ?? THEME.textMuted, fontWeight: 600 }}>{def?.label}</span>
                          <span style={{ fontSize: 10.5, color: THEME.textSub, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                            {'title' in node.data ? (node.data.title as string) : ''}
                          </span>
                        </div>
                      )
                    })
                  } catch { return null }
                })()}
              </div>
            </div>
            <div style={{ display: 'flex', gap: 8 }}>
              <button onClick={() => setPreview(null)} style={{ flex: 1, height: 34, borderRadius: 8, border: `1px solid ${THEME.border}`, background: 'transparent', color: THEME.textSub, cursor: 'pointer', fontSize: 12 }}>Cancel</button>
              <button onClick={() => { onUse(preview); setPreview(null) }} style={{ flex: 2, height: 34, borderRadius: 8, border: 'none', background: preview.color, color: '#000', fontWeight: 700, cursor: 'pointer', fontSize: 12 }}>
                Use This Template →
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  )
}

// ─────────────────────────────────────────────────────────────────────────────

function TemplateCard({
  template,
  onUse,
  onPreview,
}: {
  template: WorkspaceTemplate
  onUse: (t: WorkspaceTemplate) => void
  onPreview: (t: WorkspaceTemplate) => void
}) {
  const [hov, setHov] = useState(false)

  return (
    <div
      onMouseEnter={() => setHov(true)}
      onMouseLeave={() => setHov(false)}
      style={{ background: THEME.bgCard, border: `1px solid ${hov ? template.color + '40' : THEME.border}`, borderRadius: 10, padding: 16, position: 'relative', overflow: 'hidden', transition: 'border-color 0.15s', boxShadow: hov ? `0 0 16px ${template.color}18` : 'none' }}
    >
      <div style={{ position: 'absolute', top: 0, left: 0, right: 0, height: 2, background: `linear-gradient(90deg, ${template.color}, transparent)` }} />

      <div style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 8 }}>
        <span style={{ fontSize: 20 }}>{template.icon}</span>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 13, fontWeight: 600, color: THEME.text, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {template.name}
          </div>
          <span style={{ fontSize: 9.5, color: COMPLEXITY_COLORS[template.complexity], fontFamily: "'DM Mono', monospace", letterSpacing: '0.04em' }}>
            {template.complexity}
          </span>
        </div>
      </div>

      <p style={{ fontSize: 11.5, color: THEME.textSub, lineHeight: 1.55, marginBottom: 12, overflow: 'hidden', display: '-webkit-box', WebkitLineClamp: 2, WebkitBoxOrient: 'vertical' }}>
        {template.description}
      </p>

      <div style={{ display: 'flex', gap: 4, flexWrap: 'wrap', marginBottom: 12 }}>
        {template.tags.map((tag) => (
          <Tag key={tag} label={tag} />
        ))}
      </div>

      <div style={{ display: 'flex', gap: 6, marginTop: 4 }}>
        <button
          onClick={() => onPreview(template)}
          style={{ flex: 1, height: 30, borderRadius: 7, border: `1px solid rgba(255,255,255,0.1)`, background: 'transparent', color: 'rgba(240,242,248,0.5)', cursor: 'pointer', fontSize: 11, fontFamily: 'inherit', letterSpacing: '0.02em' }}
        >
          Preview
        </button>
        <button
          onClick={() => onUse(template)}
          style={{ flex: 2, height: 30, borderRadius: 6, background: hov ? template.color + '20' : 'transparent', border: `1px solid ${template.color}50`, color: template.color, fontSize: 11.5, fontWeight: 600, cursor: 'pointer', transition: 'background 0.15s', letterSpacing: '0.04em', fontFamily: 'inherit' }}
        >
          USE TEMPLATE
        </button>
      </div>
    </div>
  )
}
