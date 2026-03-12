import { useState } from 'react'
import type { CanvasNode, CanvasEdge, NodeKind } from '@/types'
import { NODE_DEFINITIONS, THEME } from '@/lib/constants'
import { Modal } from '@/components/ui/Modal'
import { TextBtn } from '@/components/ui/TextBtn'
import { compileWorkflow } from '@/lib/compiler'
import { analyzeFlowIntelligence, gradeColor, scoreToColor } from '@/lib/intelligence'
import { exportAsN8nJSON, exportAsOpenAITools, exportAsMCPManifest } from '@/lib/export'

// ─────────────────────────────────────────────────────────────────────────────
// Compile Modal — render + export compiled workflow in multiple formats
// ─────────────────────────────────────────────────────────────────────────────

interface CompileModalProps {
  workspaceName: string
  nodes: CanvasNode[]
  edges: CanvasEdge[]
  onClose: () => void
}

type Format = 'text' | 'markdown' | 'json' | 'export' | 'stats'

function buildMarkdown(workspaceName: string, compiledAt: string, sections: ReturnType<typeof compileWorkflow>['sections']): string {
  const lines: string[] = [
    `# ${workspaceName}`,
    `> Compiled: ${new Date(compiledAt).toLocaleString()}`,
    '',
  ]
  sections.forEach((s) => {
    const def = NODE_DEFINITIONS[s.nodeKind as NodeKind]
    lines.push(`## ${def?.icon ?? '◈'} ${s.title}`)
    if (s.tags.length > 0) lines.push(`\`${s.tags.join('`  `')}\``)
    lines.push('')
    if (s.content) lines.push(s.content)
    lines.push('', '---', '')
  })
  return lines.join('\n')
}

function downloadFile(name: string, content: string, mime: string) {
  const blob = new Blob([content], { type: mime })
  const url  = URL.createObjectURL(blob)
  const a    = document.createElement('a')
  a.href     = url
  a.download = name
  a.click()
  URL.revokeObjectURL(url)
}

export function CompileModal({ workspaceName, nodes, edges, onClose }: CompileModalProps) {
  const [copied, setCopied]   = useState(false)
  const [format, setFormat]   = useState<Format>('markdown')
  const result = compileWorkflow(workspaceName, nodes, edges)

  const getOutput = (): string => {
    if (format === 'markdown') return buildMarkdown(workspaceName, result.compiledAt, result.sections)
    if (format === 'json')     return JSON.stringify(result, null, 2)
    if (format === 'export' || format === 'stats') return ''
    return result.fullText
  }

  const output = getOutput()
  const intel = (format === 'stats') ? analyzeFlowIntelligence(nodes, edges) : null

  const handleCopy = () => {
    navigator.clipboard.writeText(output).then(() => {
      setCopied(true); setTimeout(() => setCopied(false), 2000)
    })
  }

  const handleDownload = () => {
    const ext  = format === 'markdown' ? 'md' : format === 'json' ? 'json' : 'txt'
    const mime = format === 'json' ? 'application/json' : 'text/plain'
    const slug = workspaceName.toLowerCase().replace(/[^a-z0-9]+/g, '-')
    downloadFile(`${slug}-compiled.${ext}`, output, mime)
  }

  const formatBtns: Format[] = ['text', 'markdown', 'json', 'export', 'stats']

  return (
    <Modal title="Compiled Workflow" onClose={onClose} width={620}>
      <div style={{ padding: '14px 20px' }}>

        {/* Stats row */}
        <div style={{ display: 'flex', gap: 20, marginBottom: 14, alignItems: 'center' }}>
          {[
            [`${result.sections.length}`, 'sections'],
            [`${nodes.length}`, 'nodes'],
            [`${edges.length}`, 'edges'],
          ].map(([val, lbl]) => (
            <div key={lbl} style={{ display: 'flex', gap: 5, alignItems: 'baseline' }}>
              <span style={{ fontSize: 18, fontWeight: 700, color: THEME.accent, fontFamily: "'DM Mono', monospace" }}>{val}</span>
              <span style={{ fontSize: 10, color: THEME.textMuted }}>{lbl}</span>
            </div>
          ))}
          <span style={{ marginLeft: 'auto', fontSize: 10, color: THEME.textMuted, fontFamily: "'DM Mono', monospace" }}>
            {new Date(result.compiledAt).toLocaleTimeString()}
          </span>
        </div>

        {/* Section list */}
        {result.sections.length > 0 && (
          <div style={{ display: 'flex', gap: 6, marginBottom: 12, flexWrap: 'wrap' }}>
            {result.sections.map((s) => {
              const def = NODE_DEFINITIONS[s.nodeKind as NodeKind]
              return (
                <div key={s.nodeId} style={{
                  display: 'flex', alignItems: 'center', gap: 4,
                  background: `${def?.color ?? THEME.accent}15`,
                  border: `1px solid ${def?.color ?? THEME.accent}30`,
                  borderRadius: 6, padding: '3px 8px',
                  fontSize: 10.5, color: def?.color ?? THEME.accent,
                }}>
                  <span>{def?.icon}</span>
                  <span style={{ maxWidth: 100, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{s.title}</span>
                </div>
              )
            })}
          </div>
        )}

        {/* Format selector */}
        <div style={{ display: 'flex', gap: 4, marginBottom: 10 }}>
          {formatBtns.map((f) => (
            <button key={f} onClick={() => setFormat(f)} style={{
              padding: '4px 12px', borderRadius: 6, fontSize: 10.5,
              border: `1px solid ${format === f ? THEME.accent : THEME.border}`,
              background: format === f ? THEME.accentDim : 'transparent',
              color: format === f ? THEME.accent : THEME.textMuted,
              cursor: 'pointer', fontFamily: "'DM Mono', monospace",
              letterSpacing: '0.05em', textTransform: 'uppercase',
              transition: 'all 0.15s',
            }}>{f}</button>
          ))}
        </div>

        {/* Export tab */}
        {format === 'export' && (
          <div style={{ padding: '10px 0' }}>
            <div style={{ fontSize: 11, color: THEME.textMuted, marginBottom: 12, lineHeight: 1.6 }}>
              Export workflow to external formats. Files download immediately.
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
              {[
                { label: 'Export n8n JSON', desc: 'Import directly into n8n as a workflow', fn: () => exportAsN8nJSON(workspaceName, nodes, edges), color: '#F59E0B' },
                { label: 'Export OpenAI Tools', desc: 'function-calling schema for GPT models', fn: () => exportAsOpenAITools(workspaceName, nodes), color: '#10A37F' },
                { label: 'Export MCP Manifest', desc: 'MCP tool manifest (protocol 2024-11-05)', fn: () => exportAsMCPManifest(workspaceName, nodes), color: '#818cf8' },
              ].map(({ label, desc, fn, color }) => (
                <button key={label} onClick={fn} style={{
                  display: 'flex', flexDirection: 'column', alignItems: 'flex-start',
                  padding: '10px 14px', borderRadius: 8, cursor: 'pointer',
                  background: `${color}10`, border: `1px solid ${color}40`,
                  textAlign: 'left', gap: 3,
                }}>
                  <span style={{ fontSize: 12.5, fontWeight: 700, color, letterSpacing: '-0.01em' }}>{label}</span>
                  <span style={{ fontSize: 10.5, color: THEME.textMuted }}>{desc}</span>
                </button>
              ))}
            </div>
          </div>
        )}

        {/* Stats tab */}
        {format === 'stats' && intel && (
          <div style={{ padding: '10px 0' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 14 }}>
              <div style={{ fontSize: 36, fontWeight: 800, color: scoreToColor(intel.score), fontFamily: "'DM Mono', monospace" }}>
                {intel.score}
              </div>
              <div>
                <div style={{ fontSize: 18, fontWeight: 700, color: gradeColor(intel.grade) }}>Grade {intel.grade}</div>
                <div style={{ fontSize: 11, color: THEME.textMuted }}>{intel.patterns.length} pattern{intel.patterns.length !== 1 ? 's' : ''} · {intel.stats.orphanCount} orphan{intel.stats.orphanCount !== 1 ? 's' : ''}</div>
              </div>
            </div>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 8 }}>
              {([
                ['Total Nodes',      intel.stats.totalNodes],
                ['Connected',        intel.stats.connectedNodes],
                ['Longest Path',     intel.stats.longestPath],
                ['Automation Nodes', intel.stats.automationNodes],
                ['Entry Points',     intel.stats.entryPoints.length],
                ['Exit Points',      intel.stats.exitPoints.length],
              ] as [string, number][]).map(([label, val]) => (
                <div key={label} style={{
                  background: THEME.bgInput, border: `1px solid ${THEME.border}`,
                  borderRadius: 7, padding: '8px 10px',
                }}>
                  <div style={{ fontSize: 16, fontWeight: 700, color: THEME.text, fontFamily: "'DM Mono', monospace" }}>{val}</div>
                  <div style={{ fontSize: 10, color: THEME.textMuted }}>{label}</div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Output area for text/markdown/json */}
        {format !== 'export' && format !== 'stats' && (
          <div style={{
            background: THEME.bgInput, border: `1px solid ${THEME.border}`,
            borderRadius: 8, padding: '12px 14px', maxHeight: 340, overflowY: 'auto',
            fontFamily: "'DM Mono', monospace", fontSize: 11.5, color: THEME.textSub,
            lineHeight: 1.8, whiteSpace: 'pre-wrap',
          }}>
            {output || 'No content to compile. Add nodes with content to your workspace.'}
          </div>
        )}

        <div style={{ display: 'flex', gap: 8, justifyContent: 'flex-end', marginTop: 14 }}>
          {format !== 'export' && format !== 'stats' && (
            <>
              <TextBtn label="↓ Download" onClick={handleDownload} />
              <TextBtn label={copied ? '✓ Copied' : 'Copy'} onClick={handleCopy} />
            </>
          )}
          <TextBtn label="Close" onClick={onClose} />
        </div>
      </div>
    </Modal>
  )
}
