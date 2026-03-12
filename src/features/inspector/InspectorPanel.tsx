/* eslint-disable react-refresh/only-export-components */
// _cronToHuman and _KeyValueEditor are utility exports — not components.
// Disabling react-refresh for this file matches the same pattern used in Toast.tsx.
import { useState, useEffect, useRef, type ReactNode, useCallback, type ChangeEvent } from 'react'
import type { CanvasNode, CanvasEdge, NodeKind, OutputNodeData, LogicNodeData, ReferenceNodeData, ImageNodeData, InputNodeData, TriggerNodeData, ConnectorNodeData, WebhookNodeData, ConditionNodeData, LoopNodeData, VariableNodeData } from '@/types'
import { searchServices, getServiceById } from '@/lib/connectorCatalog'
import { NODE_DEFINITIONS, THEME } from '@/lib/constants'
import { Tooltip } from '@/components/ui/Tooltip'
import { IconBtn } from '@/components/ui/IconBtn'

// ─────────────────────────────────────────────────────────────────────────────

interface InspectorPanelProps {
  node: CanvasNode | null
  allNodes: CanvasNode[]
  edges: CanvasEdge[]
  onUpdateData: (id: string, updates: Record<string, unknown>) => void
  onDelete: (id: string) => void
  onDuplicate: (id: string) => void
}

const PANEL_W = 268

// ── Shared input styles ──────────────────────────────────────────────────────

const inputBase: React.CSSProperties = {
  width: '100%',
  background: THEME.bgInput,
  border: `1px solid ${THEME.border}`,
  borderRadius: 6,
  color: THEME.text,
  fontSize: 12,
  padding: '7px 10px',
  outline: 'none',
  fontFamily: 'inherit',
  lineHeight: 1.5,
  transition: 'border-color 0.15s',
}

const selectBase: React.CSSProperties = {
  ...inputBase,
  appearance: 'none' as const,
  cursor: 'pointer',
  paddingRight: 28,
  backgroundImage: `url("data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' width='10' height='6' viewBox='0 0 10 6'%3E%3Cpath d='M0 0L5 6L10 0' fill='none' stroke='rgba(240,242,248,0.3)' stroke-width='1.5'/%3E%3C/svg%3E")`,
  backgroundRepeat: 'no-repeat',
  backgroundPosition: 'right 10px center',
}

function LabelRow({ label, children }: { label: string; children: ReactNode }) {
  return (
    <div style={{ marginBottom: 13 }}>
      <div style={{ fontSize: 9.5, color: THEME.textMuted, letterSpacing: '0.1em', marginBottom: 5, textTransform: 'uppercase', fontFamily: "'DM Mono', monospace" }}>
        {label}
      </div>
      {children}
    </div>
  )
}

// ── Node-kind-specific extended fields ──────────────────────────────────────

interface ExtrasProps {
  node: CanvasNode
  onUpdate: (updates: Record<string, unknown>) => void
}

function ImageExtras({ node, onUpdate }: ExtrasProps) {
  const data = node.data as ImageNodeData
  const fileRef = useRef<HTMLInputElement>(null)

  // B-09 fix: keep a ref to the current altText value so the FileReader
  // callback always reads the live value, not a stale closure snapshot.
  const altTextRef = useRef<string>(data.altText ?? '')
  useEffect(() => { altTextRef.current = data.altText ?? '' }, [data.altText])

  const handleFileImport = useCallback((e: ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0]
    if (!file) return
    const capturedFile = file
    const reader = new FileReader()
    reader.onload = (ev) => {
      const dataUrl = ev.target?.result as string
      onUpdate({ imageUrl: dataUrl, altText: altTextRef.current || capturedFile.name })
    }
    reader.readAsDataURL(capturedFile)
    e.target.value = ''
  }, [onUpdate])

  return (
    <>
      {data.imageUrl && (
        <LabelRow label="Preview">
          <div style={{ borderRadius: 7, overflow: 'hidden', border: `1px solid ${THEME.border}`, background: THEME.bgInput }}>
            <img
              src={data.imageUrl}
              alt={data.altText || 'Preview'}
              style={{ width: '100%', display: 'block', maxHeight: 120, objectFit: 'cover' }}
            />
          </div>
        </LabelRow>
      )}
      <LabelRow label="Local Image">
        <div style={{ display: 'flex', gap: 6 }}>
          <input
            value={data.imageUrl?.startsWith('data:') ? '(embedded local image)' : (data.imageUrl ?? '')}
            onChange={(e) => onUpdate({ imageUrl: e.target.value })}
            placeholder="Paste URL or import file…"
            style={{ ...inputBase, flex: 1, height: 32, fontSize: 11 }}
          />
          <button
            onClick={() => fileRef.current?.click()}
            style={{
              height: 32, padding: '0 10px', borderRadius: 6,
              background: THEME.bgInput, border: `1px solid ${THEME.border}`,
              color: THEME.textSub, cursor: 'pointer', fontSize: 11,
              whiteSpace: 'nowrap', flexShrink: 0,
            }}
          >
            Import
          </button>
          <input ref={fileRef} type="file" accept="image/*" onChange={handleFileImport} style={{ display: 'none' }} />
        </div>
      </LabelRow>
      <LabelRow label="Alt Text">
        <input
          value={data.altText ?? ''}
          onChange={(e) => onUpdate({ altText: e.target.value })}
          placeholder="Describe the image…"
          style={{ ...inputBase, height: 32 }}
        />
      </LabelRow>
      <LabelRow label="Source Prompt">
        <textarea
          value={data.sourcePrompt ?? ''}
          onChange={(e) => onUpdate({ sourcePrompt: e.target.value })}
          rows={3}
          style={{ ...inputBase, resize: 'vertical' }}
          placeholder="Generation prompt used…"
        />
      </LabelRow>
    </>
  )
}

function InputExtras({ node, onUpdate }: ExtrasProps) {
  const data = node.data as InputNodeData
  return (
    <LabelRow label="Variable Name">
      <input
        value={data.variableName ?? ''}
        onChange={(e) => onUpdate({ variableName: e.target.value })}
        placeholder="e.g. brand_brief"
        style={{ ...inputBase, height: 32, fontFamily: "'DM Mono', monospace", fontSize: 11 }}
      />
    </LabelRow>
  )
}

function OutputExtras({ node, onUpdate }: ExtrasProps) {
  const data = node.data as OutputNodeData
  return (
    <LabelRow label="Output Format">
      <select
        value={data.format ?? 'text'}
        onChange={(e) => onUpdate({ format: e.target.value })}
        style={{ ...selectBase, height: 32 }}
      >
        <option value="text">Plain Text</option>
        <option value="markdown">Markdown</option>
        <option value="json">JSON</option>
      </select>
    </LabelRow>
  )
}

function LogicExtras({ node, onUpdate }: ExtrasProps) {
  const data = node.data as LogicNodeData
  return (
    <LabelRow label="Operation">
      <select
        value={data.operation ?? ''}
        onChange={(e) => onUpdate({ operation: e.target.value })}
        style={{ ...selectBase, height: 32 }}
      >
        <option value="">— select —</option>
        <option value="merge">Merge</option>
        <option value="filter">Filter</option>
        <option value="transform">Transform</option>
        <option value="route">Route</option>
        <option value="split">Split</option>
        <option value="validate">Validate</option>
      </select>
    </LabelRow>
  )
}

function ReferenceExtras({ node, onUpdate }: ExtrasProps) {
  const data = node.data as ReferenceNodeData
  return (
    <>
      <LabelRow label="URL">
        <input
          value={data.url ?? ''}
          onChange={(e) => onUpdate({ url: e.target.value })}
          placeholder="https://…"
          style={{ ...inputBase, height: 32, fontSize: 11 }}
        />
      </LabelRow>
      <LabelRow label="Source Label">
        <input
          value={data.sourceLabel ?? ''}
          onChange={(e) => onUpdate({ sourceLabel: e.target.value })}
          placeholder="e.g. Linear Design System"
          style={{ ...inputBase, height: 32 }}
        />
      </LabelRow>
    </>
  )
}

// ── v1.3 Automation Node Extras ─────────────────────────────────────────────

function TriggerExtras({ node, onUpdate }: ExtrasProps) {
  const data = node.data as TriggerNodeData
  return (
    <>
      <LabelRow label="Trigger Type">
        <select
          value={data.triggerType ?? 'manual'}
          onChange={(e) => onUpdate({ triggerType: e.target.value })}
          style={{ ...selectBase, height: 32 }}
        >
          <option value="manual">Manual</option>
          <option value="schedule">Schedule (cron)</option>
          <option value="webhook">Webhook</option>
          <option value="event">Event</option>
        </select>
      </LabelRow>
      {data.triggerType === 'schedule' && (
        <LabelRow label="Cron Expression">
          <input
            value={data.schedule ?? ''}
            onChange={(e) => onUpdate({ schedule: e.target.value })}
            placeholder="0 9 * * 1-5 (weekdays 9am)"
            style={{ ...inputBase, height: 32, fontFamily: "'DM Mono', monospace", fontSize: 11 }}
          />
        </LabelRow>
      )}
      {data.triggerType === 'event' && (
        <LabelRow label="Event Name">
          <input
            value={data.eventName ?? ''}
            onChange={(e) => onUpdate({ eventName: e.target.value })}
            placeholder="e.g. user.signup"
            style={{ ...inputBase, height: 32, fontFamily: "'DM Mono', monospace", fontSize: 11 }}
          />
        </LabelRow>
      )}
      {data.triggerType === 'webhook' && (
        <LabelRow label="Webhook Path">
          <input
            value={data.webhookPath ?? ''}
            onChange={(e) => onUpdate({ webhookPath: e.target.value })}
            placeholder="/webhooks/my-trigger"
            style={{ ...inputBase, height: 32, fontFamily: "'DM Mono', monospace", fontSize: 11 }}
          />
        </LabelRow>
      )}
    </>
  )
}

function ConnectorExtras({ node, onUpdate }: ExtrasProps) {
  const data      = node.data as ConnectorNodeData
  const [query, setQuery] = useState('')
  const results   = query.length > 0 ? searchServices(query).slice(0, 8) : []
  const selected  = data.service ? getServiceById(data.service) : null

  return (
    <>
      <LabelRow label="Service">
        <div style={{ position: 'relative' }}>
          {selected && (
            <div style={{
              display: 'flex', alignItems: 'center', gap: 6,
              padding: '6px 10px', marginBottom: 4,
              background: `${selected.color}18`,
              border: `1px solid ${selected.color}40`,
              borderRadius: 6,
            }}>
              <span style={{ fontSize: 14 }}>{selected.icon}</span>
              <span style={{ fontSize: 12, fontWeight: 600, color: selected.color }}>{selected.name}</span>
              <button
                onClick={() => onUpdate({ service: '', serviceCategory: '', operation: '' })}
                style={{ marginLeft: 'auto', background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', fontSize: 11 }}
              >✕</button>
            </div>
          )}
          <input
            value={query}
            onChange={(e) => setQuery(e.target.value)}
            placeholder="Search 68+ services…"
            style={{ ...inputBase, height: 32, fontSize: 11 }}
          />
          {results.length > 0 && (
            <div style={{
              position: 'absolute', left: 0, right: 0, top: '100%', zIndex: 999,
              background: '#0a0e1a', border: '1px solid rgba(255,255,255,0.1)',
              borderRadius: 7, marginTop: 3, maxHeight: 180, overflowY: 'auto',
              boxShadow: '0 8px 24px rgba(0,0,0,0.6)',
            }}>
              {results.map((svc) => (
                <div
                  key={svc.id}
                  onClick={() => {
                    onUpdate({ service: svc.id, serviceCategory: svc.category, operation: svc.operations[0] ?? '' })
                    setQuery('')
                  }}
                  style={{
                    display: 'flex', alignItems: 'center', gap: 8, padding: '7px 10px',
                    cursor: 'pointer', borderBottom: '1px solid rgba(255,255,255,0.04)',
                  }}
                  onMouseEnter={(e) => (e.currentTarget.style.background = 'rgba(255,255,255,0.04)')}
                  onMouseLeave={(e) => (e.currentTarget.style.background = 'transparent')}
                >
                  <span style={{ fontSize: 14 }}>{svc.icon}</span>
                  <div>
                    <div style={{ fontSize: 11.5, color: svc.color, fontWeight: 600 }}>{svc.name}</div>
                    <div style={{ fontSize: 9.5, color: 'rgba(240,242,248,0.4)' }}>{svc.description.slice(0, 40)}</div>
                  </div>
                </div>
              ))}
            </div>
          )}
        </div>
      </LabelRow>
      {selected && (
        <LabelRow label="Operation">
          <select
            value={data.operation ?? ''}
            onChange={(e) => onUpdate({ operation: e.target.value })}
            style={{ ...selectBase, height: 32 }}
          >
            <option value="">— select operation —</option>
            {selected.operations.map((op) => (
              <option key={op} value={op}>{op.replace(/_/g, ' ')}</option>
            ))}
          </select>
        </LabelRow>
      )}
      <LabelRow label="Auth Type">
        <select
          value={data.authType ?? 'none'}
          onChange={(e) => {
            // C-01 fix: include all connector fields in one update to prevent
            // partial-merge races from silently dropping authType.
            onUpdate({
              service:         data.service,
              serviceCategory: data.serviceCategory,
              operation:       data.operation,
              endpoint:        data.endpoint ?? '',
              authType:        e.target.value as 'oauth' | 'apikey' | 'basic' | 'none',
            })
          }}
          style={{ ...selectBase, height: 32 }}
        >
          <option value="none">None</option>
          <option value="apikey">API Key</option>
          <option value="oauth">OAuth 2.0</option>
          <option value="basic">Basic Auth</option>
        </select>
      </LabelRow>
      <LabelRow label="Endpoint Override">
        <input
          value={data.endpoint ?? ''}
          onChange={(e) => onUpdate({
            service:         data.service,
            serviceCategory: data.serviceCategory,
            operation:       data.operation,
            authType:        data.authType ?? 'none',
            endpoint:        e.target.value,
          })}
          placeholder="Optional — override service URL"
          style={{ ...inputBase, height: 32, fontSize: 11 }}
        />
      </LabelRow>
    </>
  )
}

function WebhookExtras({ node, onUpdate }: ExtrasProps) {
  const data = node.data as WebhookNodeData
  return (
    <>
      <LabelRow label="Endpoint URL">
        <input
          value={data.endpoint ?? ''}
          onChange={(e) => onUpdate({ endpoint: e.target.value })}
          placeholder="https://api.example.com/endpoint"
          style={{ ...inputBase, height: 32, fontSize: 11 }}
        />
      </LabelRow>
      <LabelRow label="HTTP Method">
        <select
          value={data.method ?? 'POST'}
          onChange={(e) => onUpdate({ method: e.target.value })}
          style={{ ...selectBase, height: 32 }}
        >
          {['GET', 'POST', 'PUT', 'PATCH', 'DELETE'].map((m) => (
            <option key={m} value={m}>{m}</option>
          ))}
        </select>
      </LabelRow>
      <LabelRow label="Service Label">
        <input
          value={data.service ?? ''}
          onChange={(e) => onUpdate({ service: e.target.value })}
          placeholder="e.g. GitHub API"
          style={{ ...inputBase, height: 32 }}
        />
      </LabelRow>
      <LabelRow label="Response Mapping">
        <input
          value={data.responseMapping ?? ''}
          onChange={(e) => onUpdate({ responseMapping: e.target.value })}
          placeholder="$.data.items[0] or .results[]"
          style={{ ...inputBase, height: 32, fontFamily: "'DM Mono', monospace", fontSize: 11 }}
        />
      </LabelRow>
    </>
  )
}


// ── Cron human-readable preview ──────────────────────────────────────────────
// Minimal cron-to-english without external libs
export function _cronToHuman(expr: string): string {
  if (!expr.trim()) return ''
  const parts = expr.trim().split(/\s+/)
  if (parts.length < 5) return expr
  const [min, hr, dom, mon, dow] = parts
  try {
    const days: Record<string, string> = { '0':'Sun','1':'Mon','2':'Tue','3':'Wed','4':'Thu','5':'Fri','6':'Sat','7':'Sun' }
    const months: Record<string, string> = { '1':'Jan','2':'Feb','3':'Mar','4':'Apr','5':'May','6':'Jun','7':'Jul','8':'Aug','9':'Sep','10':'Oct','11':'Nov','12':'Dec' }
    let desc = 'Every '
    // dow
    if (dow !== '*') {
      const dowParts = dow.split(',').map(d => days[d] ?? d)
      if (dow.includes('-')) {
        const [from,to] = dow.split('-'); desc += `${days[from]??from}–${days[to]??to} `
      } else desc += dowParts.join(', ') + ' '
    }
    // time
    if (hr !== '*' && min !== '*') {
      const h = parseInt(hr), m = parseInt(min)
      const ampm = h >= 12 ? 'PM' : 'AM'
      desc += `at ${h % 12 || 12}:${String(m).padStart(2,'0')} ${ampm}`
    } else if (hr !== '*') {
      desc += `hour ${hr} (any minute)`
    } else if (min !== '*') {
      desc += `minute ${min} of every hour`
    } else {
      desc += 'minute'
    }
    // dom / month
    if (dom !== '*') desc += `, day ${dom}`
    if (mon !== '*') desc += ` of ${months[mon] ?? mon}`
    return desc
  } catch {
    return expr
  }
}


// ── KeyValue Editor ───────────────────────────────────────────────────────────

interface KeyValueEditorProps {
  value: Record<string, string>
  onChange: (val: Record<string, string>) => void
  keyPlaceholder?: string
  valuePlaceholder?: string
}

export function _KeyValueEditor({ value, onChange, keyPlaceholder = 'Key', valuePlaceholder = 'Value' }: KeyValueEditorProps) {
  const entries = Object.entries(value)

  const update = (idx: number, field: 'k' | 'v', newVal: string) => {
    const next = [...entries]
    if (field === 'k') next[idx] = [newVal, next[idx][1]]
    else               next[idx] = [next[idx][0], newVal]
    onChange(Object.fromEntries(next.filter(([k]) => k.trim() !== '')))
  }

  const addRow = () => {
    onChange({ ...value, '': '' })
  }

  const removeRow = (idx: number) => {
    const next = entries.filter((_, i) => i !== idx)
    onChange(Object.fromEntries(next))
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
      {entries.map(([k, v], idx) => (
        <div key={idx} style={{ display: 'flex', gap: 4, alignItems: 'center' }}>
          <input
            value={k}
            onChange={(e) => update(idx, 'k', e.target.value)}
            placeholder={keyPlaceholder}
            style={{ ...inputBase, height: 28, flex: 1, fontSize: 11 }}
          />
          <input
            value={v}
            onChange={(e) => update(idx, 'v', e.target.value)}
            placeholder={valuePlaceholder}
            style={{ ...inputBase, height: 28, flex: 1.5, fontSize: 11 }}
          />
          <button
            onClick={() => removeRow(idx)}
            style={{ height: 28, width: 28, flexShrink: 0, borderRadius: 5, border: 'none', background: 'transparent', color: THEME.textMuted, cursor: 'pointer', fontSize: 12 }}
          >✕</button>
        </div>
      ))}
      <button
        onClick={addRow}
        style={{
          height: 26, borderRadius: 5,
          border: `1px dashed ${THEME.border}`,
          background: 'transparent', color: THEME.textMuted,
          cursor: 'pointer', fontSize: 10, letterSpacing: '0.06em',
          fontFamily: "'DM Mono', monospace",
        }}
      >+ Add header</button>
    </div>
  )
}

// ── Condition Node ────────────────────────────────────────────────────────────

function ConditionExtras({ node, onUpdate }: ExtrasProps) {
  const data = node.data as ConditionNodeData
  return (
    <>
      <LabelRow label="Expression">
        <input
          value={data.expression ?? ''}
          onChange={(e) => onUpdate({ expression: e.target.value })}
          placeholder="e.g. {{input}} > 10  or  {{status}} === 'ok'"
          style={{ ...inputBase, height: 32, fontFamily: "'DM Mono', monospace", fontSize: 11 }}
        />
        <div style={{ fontSize: 9.5, color: THEME.textMuted, marginTop: 4, lineHeight: 1.6 }}>
          Use {'{{variableName}}'} to reference upstream values.
        </div>
      </LabelRow>
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
        <LabelRow label="✓ True Label">
          <input value={data.trueBranch ?? 'True'} onChange={(e) => onUpdate({ trueBranch: e.target.value })} style={{ ...inputBase, height: 32 }} />
        </LabelRow>
        <LabelRow label="✕ False Label">
          <input value={data.falseBranch ?? 'False'} onChange={(e) => onUpdate({ falseBranch: e.target.value })} style={{ ...inputBase, height: 32 }} />
        </LabelRow>
      </div>
    </>
  )
}

// ── Loop Node ─────────────────────────────────────────────────────────────────

function LoopExtras({ node, onUpdate }: ExtrasProps) {
  const data = node.data as LoopNodeData
  return (
    <>
      <LabelRow label="Iterate Over">
        <input
          value={data.iterateOver ?? ''}
          onChange={(e) => onUpdate({ iterateOver: e.target.value })}
          placeholder="e.g. {{results}}  or  $.data.items"
          style={{ ...inputBase, height: 32, fontFamily: "'DM Mono', monospace", fontSize: 11 }}
        />
      </LabelRow>
      <LabelRow label="Item Variable">
        <input
          value={data.itemVar ?? 'item'}
          onChange={(e) => onUpdate({ itemVar: e.target.value })}
          placeholder="item"
          style={{ ...inputBase, height: 32, fontFamily: "'DM Mono', monospace", fontSize: 11 }}
        />
        <div style={{ fontSize: 9.5, color: THEME.textMuted, marginTop: 4 }}>
          Each iteration exposes {'{{' + (data.itemVar || 'item') + '}'} downstream.
        </div>
      </LabelRow>
      <LabelRow label="Max Iterations (safety cap)">
        <input
          type="number"
          value={data.maxIterations ?? 100}
          onChange={(e) => onUpdate({ maxIterations: Math.max(1, parseInt(e.target.value) || 100) })}
          min={1} max={10000}
          style={{ ...inputBase, height: 32 }}
        />
      </LabelRow>
    </>
  )
}

// ── Variable Node ─────────────────────────────────────────────────────────────

function VariableExtras({ node, onUpdate }: ExtrasProps) {
  const data = node.data as VariableNodeData
  return (
    <>
      <LabelRow label="Variable Name">
        <input
          value={data.variableName ?? ''}
          onChange={(e) => onUpdate({ variableName: e.target.value.replace(/[^a-zA-Z0-9_]/g, '') })}
          placeholder="e.g. user_count"
          style={{ ...inputBase, height: 32, fontFamily: "'DM Mono', monospace", fontSize: 11 }}
        />
        {data.variableName && (
          <div style={{ fontSize: 9.5, color: THEME.textMuted, marginTop: 4 }}>
            Reference as {'{{' + data.variableName + '}}'} in expressions.
          </div>
        )}
      </LabelRow>
      <LabelRow label="Default Value">
        <input
          value={data.defaultValue ?? ''}
          onChange={(e) => onUpdate({ defaultValue: e.target.value })}
          placeholder="e.g. 0  or  &quot;&quot;  or  []"
          style={{ ...inputBase, height: 32, fontFamily: "'DM Mono', monospace", fontSize: 11 }}
        />
      </LabelRow>
      <LabelRow label="Scope">
        <select value={data.scope ?? 'flow'} onChange={(e) => onUpdate({ scope: e.target.value })} style={{ ...selectBase, height: 32 }}>
          <option value="flow">Flow — resets each run</option>
          <option value="workspace">Workspace — persists across runs</option>
        </select>
      </LabelRow>
    </>
  )
}

// ── Main Panel ────────────────────────────────────────────────────────────────

export function InspectorPanel({ node, allNodes, edges, onUpdateData, onDelete, onDuplicate }: InspectorPanelProps) {
  const [title, setTitle] = useState('')
  const [content, setContent] = useState('')
  const [tags, setTags] = useState('')

  useEffect(() => {
    if (node) {
      setTitle(('title' in node.data ? node.data.title : '') as string || '')
      setContent(('content' in node.data ? node.data.content : '') as string || '')
      setTags((('tags' in node.data ? node.data.tags : []) as string[]).join(', '))
    }
  }, [node?.id]) // eslint-disable-line react-hooks/exhaustive-deps

  if (!node) {
    return (
      <div style={{ width: PANEL_W, background: THEME.bgPanel, borderLeft: `1px solid ${THEME.border}`, display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', gap: 10, padding: 24, flexShrink: 0 }}>
        <div style={{ fontSize: 28, opacity: 0.15 }}>◈</div>
        <div style={{ fontSize: 12, color: THEME.textMuted, textAlign: 'center', lineHeight: 1.65 }}>
          Select a node to inspect
        </div>
        <div style={{ marginTop: 8, padding: '8px 12px', background: THEME.bgInput, border: `1px solid ${THEME.border}`, borderRadius: 7 }}>
          <div style={{ fontSize: 9.5, color: THEME.textMuted, letterSpacing: '0.06em', fontFamily: "'DM Mono', monospace", lineHeight: 1.9 }}>
            Click — select<br />
            Double-click — edit<br />
            ⌘K — command palette<br />
            ? — keyboard shortcuts
          </div>
        </div>
      </div>
    )
  }

  const def = NODE_DEFINITIONS[node.type]
  const inEdges = edges.filter((e) => e.to === node.id)
  const outEdges = edges.filter((e) => e.from === node.id)

  const handleSave = () => {
    onUpdateData(node.id, {
      title,
      content,
      tags: tags.split(',').map((t) => t.trim()).filter(Boolean),
    })
  }

  const handleExtrasUpdate = (updates: Record<string, unknown>) => {
    onUpdateData(node.id, updates)
  }

  const renderExtras = (kind: NodeKind) => {
    switch (kind) {
      case 'image':     return <ImageExtras node={node} onUpdate={handleExtrasUpdate} />
      case 'input':     return <InputExtras node={node} onUpdate={handleExtrasUpdate} />
      case 'output':    return <OutputExtras node={node} onUpdate={handleExtrasUpdate} />
      case 'logic':     return <LogicExtras node={node} onUpdate={handleExtrasUpdate} />
      case 'reference': return <ReferenceExtras node={node} onUpdate={handleExtrasUpdate} />
      // v1.3 automation nodes
      case 'trigger':   return <TriggerExtras node={node} onUpdate={handleExtrasUpdate} />
      case 'connector': return <ConnectorExtras node={node} onUpdate={handleExtrasUpdate} />
      case 'webhook':   return <WebhookExtras node={node} onUpdate={handleExtrasUpdate} />
      // v1.4 logic nodes
      case 'condition': return <ConditionExtras node={node} onUpdate={handleExtrasUpdate} />
      case 'loop':      return <LoopExtras node={node} onUpdate={handleExtrasUpdate} />
      case 'variable':  return <VariableExtras node={node} onUpdate={handleExtrasUpdate} />
      default:          return null
    }
  }

  return (
    <div style={{ width: PANEL_W, background: THEME.bgPanel, borderLeft: `1px solid ${THEME.border}`, display: 'flex', flexDirection: 'column', flexShrink: 0, overflow: 'hidden' }}>
      {/* Header */}
      <div style={{ padding: '12px 14px', borderBottom: `1px solid ${THEME.border}`, display: 'flex', alignItems: 'center', gap: 8 }}>
        <div style={{ width: 30, height: 30, borderRadius: 7, background: `${def?.color ?? THEME.textMuted}18`, border: `1px solid ${def?.color ?? THEME.textMuted}40`, display: 'flex', alignItems: 'center', justifyContent: 'center', fontSize: 14, flexShrink: 0 }}>
          {def?.icon}
        </div>
        <div style={{ flex: 1, minWidth: 0 }}>
          <div style={{ fontSize: 11, fontWeight: 600, color: def?.color ?? THEME.text, letterSpacing: '0.06em', textTransform: 'uppercase', fontFamily: "'DM Mono', monospace" }}>
            {def?.label}
          </div>
          <div style={{ fontSize: 9.5, color: THEME.textMuted, fontFamily: "'DM Mono', monospace", overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
            {node.id}
          </div>
        </div>
        <div style={{ display: 'flex', gap: 3 }}>
          <Tooltip label="Duplicate (⌘D)">
            <IconBtn icon="⧉" onClick={() => onDuplicate(node.id)} small />
          </Tooltip>
          <Tooltip label="Delete">
            <IconBtn icon="⌫" onClick={() => onDelete(node.id)} small danger />
          </Tooltip>
        </div>
      </div>

      {/* Scrollable fields */}
      <div style={{ flex: 1, overflowY: 'auto', padding: 14 }}>

        <LabelRow label="Title">
          <input
            value={title}
            onChange={(e) => setTitle(e.target.value)}
            onBlur={handleSave}
            style={{ ...inputBase, height: 32 }}
            placeholder="Node title…"
          />
        </LabelRow>

        <LabelRow label="Content">
          <textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            onBlur={handleSave}
            rows={5}
            style={{ ...inputBase, resize: 'vertical' }}
            placeholder="Node content…"
          />
        </LabelRow>

        <LabelRow label="Tags">
          <input
            value={tags}
            onChange={(e) => setTags(e.target.value)}
            onBlur={handleSave}
            style={{ ...inputBase, height: 32, fontSize: 11 }}
            placeholder="tag1, tag2, tag3"
          />
        </LabelRow>

        {/* Node-kind extended fields */}
        {renderExtras(node.type)}

        {/* Connections */}
        {(inEdges.length > 0 || outEdges.length > 0) && (
          <div style={{ marginTop: 4 }}>
            <div style={{ fontSize: 9.5, color: THEME.textMuted, letterSpacing: '0.1em', marginBottom: 8, textTransform: 'uppercase', fontFamily: "'DM Mono', monospace" }}>
              Connections
            </div>
            {inEdges.length > 0 && (
              <div style={{ marginBottom: 6 }}>
                <div style={{ fontSize: 9, color: THEME.textMuted, marginBottom: 4 }}>← Inputs ({inEdges.length})</div>
                {inEdges.map((e) => {
                  const fromNode = allNodes.find((n) => n.id === e.from)
                  const fromTitle = fromNode && 'title' in fromNode.data ? fromNode.data.title as string : fromNode?.id
                  return (
                    <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: e.color ?? THEME.textMuted, flexShrink: 0 }} />
                      <span style={{ fontSize: 10.5, color: THEME.textSub, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {fromTitle ?? e.from}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
            {outEdges.length > 0 && (
              <div>
                <div style={{ fontSize: 9, color: THEME.textMuted, marginBottom: 4 }}>→ Outputs ({outEdges.length})</div>
                {outEdges.map((e) => {
                  const toNode = allNodes.find((n) => n.id === e.to)
                  const toTitle = toNode && 'title' in toNode.data ? toNode.data.title as string : toNode?.id
                  return (
                    <div key={e.id} style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 3 }}>
                      <div style={{ width: 6, height: 6, borderRadius: '50%', background: e.color ?? THEME.textMuted, flexShrink: 0 }} />
                      <span style={{ fontSize: 10.5, color: THEME.textSub, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>
                        {toTitle ?? e.to}
                      </span>
                    </div>
                  )
                })}
              </div>
            )}
          </div>
        )}

        {/* Position */}
        <div style={{ marginTop: 14 }}>
          <div style={{ fontSize: 9.5, color: THEME.textMuted, letterSpacing: '0.1em', marginBottom: 6, textTransform: 'uppercase', fontFamily: "'DM Mono', monospace" }}>Position</div>
          <div style={{ display: 'flex', gap: 6 }}>
            {([['X', Math.round(node.x)], ['Y', Math.round(node.y)], ['W', Math.round(node.width ?? 0)], ['H', Math.round(node.height ?? 0)]] as [string, number][]).map(([l, v]) => (
              <div key={l} style={{ flex: 1, background: THEME.bgInput, borderRadius: 5, padding: '4px 6px', border: `1px solid ${THEME.border}` }}>
                <div style={{ fontSize: 8.5, color: THEME.textMuted, letterSpacing: '0.06em', fontFamily: "'DM Mono', monospace" }}>{l}</div>
                <div style={{ fontSize: 11, color: THEME.text, fontFamily: "'DM Mono', monospace" }}>{v}</div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Save button */}
      <div style={{ padding: '10px 14px', borderTop: `1px solid ${THEME.border}` }}>
        <button
          onClick={handleSave}
          style={{
            width: '100%', height: 32, borderRadius: 7,
            background: THEME.accent, border: 'none',
            color: '#000', fontSize: 11.5, fontWeight: 700,
            cursor: 'pointer', letterSpacing: '0.04em', fontFamily: 'inherit',
          }}
        >
          SAVE CHANGES
        </button>
      </div>
    </div>
  )
}
