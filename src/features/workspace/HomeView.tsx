import { useState, useMemo, type ChangeEvent } from 'react'
import type { WorkspaceTemplate } from '@/types'
import { THEME } from '@/lib/constants'
import { useWorkspaceStore } from '@/stores/workspaceStore'
import { WorkspaceCard } from './WorkspaceCard'
import { CreateWorkspaceModal } from './CreateWorkspaceModal'
import { TemplatesView } from '@/features/templates/TemplatesView'
import { ConfirmModal } from '@/components/ui/Modal'
import { TextBtn } from '@/components/ui/TextBtn'
import { WORKFLOW_CATEGORIES } from '@/lib/workflowCategories'

// ─────────────────────────────────────────────────────────────────────────────

type SortKey = 'updated' | 'created' | 'name' | 'nodes'

export function HomeView() {
  const {
    workspaceList, openWorkspace, createWorkspace,
    createWorkspaceFromTemplate, deleteWorkspace, resetToDemo,
  } = useWorkspaceStore()

  const isFirstRun = workspaceList.length === 0 && !localStorage.getItem('danverse_v1:seen_welcome')
  const [showWelcome,   setShowWelcome]   = useState(isFirstRun)
  const [showCreate,    setShowCreate]    = useState(false)
  const [showTemplates, setShowTemplates] = useState(false)
  const [confirmDelete, setConfirmDelete] = useState<string | null>(null)
  const [confirmReset,  setConfirmReset]  = useState(false)
  const [search,        setSearch]        = useState('')
  const [sort,          setSort]          = useState<SortKey>('updated')
  const [activeCategory, setActiveCategory] = useState<string | null>(null)

  const filtered = useMemo(() => {
    let list = [...workspaceList]
    if (search.trim()) {
      const q = search.toLowerCase()
      list = list.filter((ws) =>
        ws.name.toLowerCase().includes(q) || ws.description.toLowerCase().includes(q)
      )
    }
    if (activeCategory) {
      const cat = WORKFLOW_CATEGORIES.find((c) => c.id === activeCategory)
      if (cat) {
        list = list.filter((ws) =>
          ws.name.toLowerCase().includes(cat.label.toLowerCase()) ||
          ws.description.toLowerCase().includes(cat.label.toLowerCase()) ||
          ws.description.toLowerCase().includes(cat.id.toLowerCase())
        )
      }
    }
    list.sort((a, b) => {
      if (sort === 'name')    return a.name.localeCompare(b.name)
      if (sort === 'nodes')   return (b.nodeCount ?? 0) - (a.nodeCount ?? 0)
      if (sort === 'created') return b.createdAt.localeCompare(a.createdAt)
      return b.updatedAt.localeCompare(a.updatedAt)
    })
    return list
  }, [workspaceList, search, sort, activeCategory])

  const handleDismissWelcome = () => {
    localStorage.setItem('danverse_v1:seen_welcome', '1')
    setShowWelcome(false)
  }

  const handleCreate = (name: string, description: string, color: string) => {
    const ws = createWorkspace(name, description, color)
    setShowCreate(false); openWorkspace(ws.id)
  }

  const handleUseTemplate = (template: WorkspaceTemplate) => {
    const inner = template.makeWorkspace()
    const ws = createWorkspaceFromTemplate(inner, {
      name: template.name, description: template.description, color: template.color,
    })
    setShowTemplates(false); openWorkspace(ws.id)
  }

  const sortOptions: { key: SortKey; label: string }[] = [
    { key: 'updated', label: 'Recently updated' },
    { key: 'created', label: 'Date created' },
    { key: 'name',    label: 'Name A–Z' },
    { key: 'nodes',   label: 'Most nodes' },
  ]

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%', background: THEME.bg, fontFamily: "'Outfit', system-ui, sans-serif" }}>

      {/* ── Nav ── */}
      <div style={{
        height: 56, display: 'flex', alignItems: 'center', padding: '0 24px',
        borderBottom: `1px solid ${THEME.border}`, background: THEME.bgNav,
        backdropFilter: 'blur(20px)', flexShrink: 0, gap: 12,
      }}>
        {/* Logo */}
        <div style={{
          width: 30, height: 30, borderRadius: 8, flexShrink: 0,
          background: `linear-gradient(135deg, ${THEME.accent} 0%, ${THEME.accent}70 100%)`,
          display: 'flex', alignItems: 'center', justifyContent: 'center',
          fontSize: 15, fontWeight: 800, color: '#000', letterSpacing: '-0.05em',
          boxShadow: `0 0 18px ${THEME.accentGlow}`,
        }}>D</div>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 13.5, fontWeight: 700, color: THEME.text, letterSpacing: '-0.02em', lineHeight: 1.2 }}>DANVERSE</div>
          <div style={{ fontSize: 9, color: THEME.textMuted, letterSpacing: '0.1em', fontFamily: "'DM Mono', monospace" }}>VISUAL WORKFLOW SYSTEM</div>
        </div>
        <div style={{ display: 'flex', gap: 6 }}>
          <TextBtn label="Templates" onClick={() => setShowTemplates(true)} small />
          <TextBtn label="Reset Demo" onClick={() => setConfirmReset(true)} small />
          <TextBtn label="+ New Workspace" onClick={() => setShowCreate(true)} variant="primary" small />
        </div>
      </div>

      {/* ── Welcome Banner (first-run only) ── */}
      {showWelcome && (
        <div style={{
          margin: '20px 28px 0',
          padding: '20px 24px',
          background: `linear-gradient(135deg, ${THEME.accent}10 0%, transparent 100%)`,
          border: `1px solid ${THEME.accent}30`,
          borderRadius: 12,
          position: 'relative',
          flexShrink: 0,
        }}>
          <button
            onClick={handleDismissWelcome}
            aria-label="Dismiss welcome banner"
            style={{ position: 'absolute', top: 12, right: 12, background: 'none', border: 'none', color: THEME.textMuted, cursor: 'pointer', fontSize: 16 }}
          >✕</button>
          <div style={{ fontSize: 20, marginBottom: 6 }}>👋</div>
          <div style={{ fontSize: 15, fontWeight: 700, color: THEME.text, marginBottom: 4 }}>Welcome to DANVERSE</div>
          <div style={{ fontSize: 12, color: THEME.textMuted, marginBottom: 16, lineHeight: 1.6 }}>
            Design AI pipelines visually. Export to n8n, OpenAI Tools, or MCP — all locally, no cloud required.
          </div>
          <div style={{ display: 'flex', gap: 10, flexWrap: 'wrap' }}>
            <button
              onClick={() => { handleDismissWelcome(); setShowTemplates(true) }}
              style={{
                padding: '8px 16px', borderRadius: 8, border: 'none',
                background: THEME.accent, color: '#000', fontSize: 12, fontWeight: 600, cursor: 'pointer',
              }}
            >
              🎯 Start from Template
            </button>
            <button
              onClick={() => { handleDismissWelcome(); setShowCreate(true) }}
              style={{
                padding: '8px 16px', borderRadius: 8,
                border: `1px solid ${THEME.border}`,
                background: THEME.bgCard, color: THEME.text, fontSize: 12, cursor: 'pointer',
              }}
            >
              ✦ Start Blank
            </button>
          </div>
        </div>
      )}

      {/* ── Content ── */}
      <div style={{ flex: 1, overflowY: 'auto', padding: '28px 28px' }}>
        <div style={{ maxWidth: 920, margin: '0 auto' }}>

          {/* Header + Search + Sort */}
          <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20, flexWrap: 'wrap' }}>
            <div style={{ flex: 1, minWidth: 200 }}>
              <h2 style={{ fontSize: 18, fontWeight: 700, color: THEME.text, letterSpacing: '-0.025em', marginBottom: 2 }}>
                Workspaces
              </h2>
              <p style={{ fontSize: 12, color: THEME.textMuted }}>
                {workspaceList.length} total · {filtered.length} shown
              </p>
            </div>

            {/* Search input */}
            <div style={{
              display: 'flex', alignItems: 'center', gap: 8,
              background: THEME.bgInput, border: `1px solid ${THEME.border}`,
              borderRadius: 8, padding: '0 12px', height: 34,
            }}>
              <span style={{ fontSize: 13, color: THEME.textMuted }}>⌕</span>
              <input
                value={search}
                onChange={(e: ChangeEvent<HTMLInputElement>) => setSearch(e.target.value)}
                placeholder="Search workspaces…"
                style={{
                  background: 'none', border: 'none', outline: 'none',
                  color: THEME.text, fontSize: 12.5, fontFamily: 'inherit',
                  width: 180,
                }}
              />
              {search && (
                <button onClick={() => setSearch('')} style={{
                  background: 'none', border: 'none', color: THEME.textMuted,
                  cursor: 'pointer', fontSize: 11, padding: 0, lineHeight: 1,
                }}>✕</button>
              )}
            </div>

            {/* Sort dropdown */}
            <select
              value={sort}
              onChange={(e: ChangeEvent<HTMLSelectElement>) => setSort(e.target.value as SortKey)}
              style={{
                background: THEME.bgInput, border: `1px solid ${THEME.border}`,
                borderRadius: 8, color: THEME.textSub, fontSize: 11.5,
                padding: '0 10px', height: 34, cursor: 'pointer',
                fontFamily: 'inherit', outline: 'none',
              }}
            >
              {sortOptions.map((o) => (
                <option key={o.key} value={o.key}>{o.label}</option>
              ))}
            </select>
          </div>

          {/* Category filter chips */}
          <div style={{ display: 'flex', gap: 6, flexWrap: 'wrap', marginBottom: 14 }}>
            <button
              onClick={() => setActiveCategory(null)}
              style={{
                padding: '4px 10px', borderRadius: 20, fontSize: 10.5, fontWeight: 500,
                cursor: 'pointer', border: `1px solid ${!activeCategory ? THEME.accent : THEME.borderSub}`,
                background: !activeCategory ? THEME.accentDim : 'transparent',
                color: !activeCategory ? THEME.accent : THEME.textMuted,
                transition: 'all 0.15s', fontFamily: 'inherit',
              }}
            >All</button>
            {WORKFLOW_CATEGORIES.map((cat) => (
              <button
                key={cat.id}
                onClick={() => setActiveCategory(activeCategory === cat.id ? null : cat.id)}
                style={{
                  padding: '4px 10px', borderRadius: 20, fontSize: 10.5, fontWeight: 500,
                  cursor: 'pointer',
                  border: `1px solid ${activeCategory === cat.id ? cat.color : THEME.borderSub}`,
                  background: activeCategory === cat.id ? `${cat.color}18` : 'transparent',
                  color: activeCategory === cat.id ? cat.color : THEME.textMuted,
                  transition: 'all 0.15s', fontFamily: 'inherit',
                  display: 'flex', alignItems: 'center', gap: 4,
                }}
              >
                <span style={{ fontSize: 11 }}>{cat.icon}</span>
                {cat.label}
              </button>
            ))}
          </div>

          {/* Empty states */}
          {workspaceList.length === 0 ? (
            <div style={{
              display: 'flex', flexDirection: 'column', alignItems: 'center',
              justifyContent: 'center', padding: '80px 40px',
              border: `1px dashed ${THEME.border}`, borderRadius: 16, gap: 14,
            }}>
              <div style={{ fontSize: 48, opacity: 0.1 }}>◈</div>
              <div style={{ fontSize: 15, fontWeight: 600, color: THEME.textSub }}>No workspaces yet</div>
              <div style={{ fontSize: 12.5, color: THEME.textMuted, textAlign: 'center', lineHeight: 1.7 }}>
                Start from scratch or pick a template
              </div>
              <div style={{ display: 'flex', gap: 8, marginTop: 4 }}>
                <TextBtn label="Browse Templates" onClick={() => setShowTemplates(true)} />
                <TextBtn label="+ Create Workspace" onClick={() => setShowCreate(true)} variant="primary" />
              </div>
            </div>
          ) : filtered.length === 0 ? (
            <div style={{
              padding: '60px 40px', textAlign: 'center',
              border: `1px dashed ${THEME.border}`, borderRadius: 16,
            }}>
              <div style={{ fontSize: 32, opacity: 0.15, marginBottom: 12 }}>⌕</div>
              <div style={{ fontSize: 14, color: THEME.textSub, marginBottom: 6 }}>No results for "{search}"</div>
              <button onClick={() => setSearch('')} style={{
                background: 'none', border: 'none', color: THEME.accent,
                fontSize: 12, cursor: 'pointer', fontFamily: 'inherit',
              }}>Clear search</button>
            </div>
          ) : (
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: 14 }}>
              {filtered.map((ws) => (
                <WorkspaceCard
                  key={ws.id} workspace={ws}
                  onClick={() => openWorkspace(ws.id)}
                  onDelete={(id) => setConfirmDelete(id)}
                />
              ))}
            </div>
          )}
        </div>
      </div>

      {/* ── Footer ── */}
      <div style={{
        borderTop: `1px solid ${THEME.border}`, padding: '8px 24px',
        display: 'flex', alignItems: 'center', gap: 8,
        background: THEME.bgNav, flexShrink: 0,
      }}>
        <span style={{ fontSize: 10, color: THEME.textMuted, fontFamily: "'DM Mono', monospace", letterSpacing: '0.06em' }}>
          DANVERSE-SYSTEM · Local-First Visual Workflow Canvas · v1.3
        </span>
        <div style={{ marginLeft: 'auto', display: 'flex', alignItems: 'center', gap: 6 }}>
          <div style={{ width: 6, height: 6, borderRadius: '50%', background: THEME.accent, boxShadow: `0 0 6px ${THEME.accent}` }} />
          <span style={{ fontSize: 10, color: THEME.textMuted, fontFamily: "'DM Mono', monospace" }}>local · offline</span>
        </div>
      </div>

      {/* ── Modals ── */}
      {showCreate    && <CreateWorkspaceModal onClose={() => setShowCreate(false)} onCreate={handleCreate} />}
      {showTemplates && <TemplatesView onUse={handleUseTemplate} onClose={() => setShowTemplates(false)} />}
      {confirmDelete && (
        <ConfirmModal message="Delete this workspace? This cannot be undone."
          onConfirm={() => { deleteWorkspace(confirmDelete!); setConfirmDelete(null) }}
          onCancel={() => setConfirmDelete(null)} />
      )}
      {confirmReset && (
        <ConfirmModal message="Reset to demo? All current workspaces will be replaced."
          onConfirm={() => { resetToDemo(); setConfirmReset(false) }}
          onCancel={() => setConfirmReset(false)} />
      )}
    </div>
  )
}
