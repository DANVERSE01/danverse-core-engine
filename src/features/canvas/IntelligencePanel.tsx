// ─────────────────────────────────────────────────────────────────────────────
// DANVERSE-SYSTEM — Intelligence Panel  v1.3
//
// Floating workspace analysis panel. Shows score ring, stat pills,
// pattern cards, and per-node issue flags.
// ─────────────────────────────────────────────────────────────────────────────

import { useMemo } from 'react'
import type { CanvasNode, CanvasEdge } from '@/types'
import { THEME } from '@/lib/constants'
import {
  analyzeFlowIntelligence,
  gradeColor,
  severityColor,
} from '@/lib/intelligence'
import { TOTAL_SERVICES as CATALOG_TOTAL } from '@/lib/connectorCatalog'

interface IntelligencePanelProps {
  nodes: CanvasNode[]
  edges: CanvasEdge[]
  onHighlightNode: (id: string) => void
  onClose: () => void
}

export function IntelligencePanel({ nodes, edges, onHighlightNode, onClose }: IntelligencePanelProps) {
  const intel = useMemo(() => analyzeFlowIntelligence(nodes, edges), [nodes, edges])

  // ── Score ring ─────────────────────────────────────────────────────────────
  const R          = 44
  const CIRC       = 2 * Math.PI * R
  const dashOffset = CIRC * (1 - intel.score / 100)
  const gColor     = gradeColor(intel.grade)

  return (
    <div style={{
      position: 'fixed',
      right: 16,
      top: 80,
      width: 300,
      maxHeight: '80vh',
      overflowY: 'auto',
      background: THEME.bgPanel,
      border: `1px solid ${THEME.border}`,
      borderRadius: 12,
      boxShadow: '0 16px 48px rgba(0,0,0,0.6)',
      zIndex: 500,
      fontFamily: "'Outfit', system-ui, sans-serif",
    }}>

      {/* Header */}
      <div style={{
        padding: '12px 14px',
        borderBottom: `1px solid ${THEME.border}`,
        display: 'flex',
        alignItems: 'center',
        gap: 8,
      }}>
        <span style={{ fontSize: 16 }}>🧠</span>
        <div style={{ flex: 1 }}>
          <div style={{ fontSize: 12.5, fontWeight: 700, color: THEME.text, letterSpacing: '-0.01em' }}>
            Flow Intelligence
          </div>
          <div style={{ fontSize: 9.5, color: THEME.textMuted, fontFamily: "'DM Mono', monospace" }}>
            {CATALOG_TOTAL}+ services · v1.3
          </div>
        </div>
        <button
          onClick={onClose}
          style={{
            background: 'none', border: 'none', color: THEME.textMuted,
            cursor: 'pointer', fontSize: 14, lineHeight: 1, padding: 4,
          }}
        >✕</button>
      </div>

      <div style={{ padding: '14px' }}>

        {/* Score Ring */}
        <div style={{ display: 'flex', justifyContent: 'center', marginBottom: 14 }}>
          <div style={{ position: 'relative', width: 120, height: 120 }}>
            <svg width={120} height={120} style={{ transform: 'rotate(-90deg)' }}>
              {/* Track */}
              <circle
                cx={60} cy={60} r={R}
                fill="none"
                stroke={`${gColor}20`}
                strokeWidth={8}
              />
              {/* Progress */}
              <circle
                cx={60} cy={60} r={R}
                fill="none"
                stroke={gColor}
                strokeWidth={8}
                strokeLinecap="round"
                strokeDasharray={CIRC}
                strokeDashoffset={dashOffset}
                style={{ transition: 'stroke-dashoffset 0.8s ease, stroke 0.4s' }}
              />
            </svg>
            {/* Center label */}
            <div style={{
              position: 'absolute', inset: 0,
              display: 'flex', flexDirection: 'column',
              alignItems: 'center', justifyContent: 'center',
            }}>
              <div style={{ fontSize: 22, fontWeight: 800, color: gColor, lineHeight: 1, fontFamily: "'DM Mono', monospace" }}>
                {intel.score}
              </div>
              <div style={{ fontSize: 13, fontWeight: 700, color: gColor, letterSpacing: '0.04em' }}>
                {intel.grade}
              </div>
            </div>
          </div>
        </div>

        {/* Stat Pills */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 1fr)', gap: 4, marginBottom: 14 }}>
          {([
            ['Nodes',    intel.stats.totalNodes],
            ['Linked',   intel.stats.connectedNodes],
            ['Orphans',  intel.stats.orphanCount],
            ['Depth',    intel.stats.longestPath],
            ['Auto',     intel.stats.automationNodes],
          ] as [string, number][]).map(([label, val]) => (
            <div key={label} style={{
              background: THEME.bgInput,
              border: `1px solid ${THEME.border}`,
              borderRadius: 7,
              padding: '6px 4px',
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: 1,
            }}>
              <div style={{ fontSize: 14, fontWeight: 700, color: THEME.text, fontFamily: "'DM Mono', monospace", lineHeight: 1 }}>
                {val}
              </div>
              <div style={{ fontSize: 8, color: THEME.textMuted, letterSpacing: '0.05em', textAlign: 'center' }}>
                {label}
              </div>
            </div>
          ))}
        </div>

        {/* Pattern Cards */}
        {intel.patterns.length > 0 && (
          <div style={{ marginBottom: 14 }}>
            <div style={{ fontSize: 9.5, color: THEME.textMuted, letterSpacing: '0.1em', marginBottom: 8, textTransform: 'uppercase', fontFamily: "'DM Mono', monospace" }}>
              Patterns ({intel.patterns.length})
            </div>
            <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
              {intel.patterns.map((pattern, i) => {
                const sColor = severityColor(pattern.severity)
                return (
                  <div key={i} style={{
                    background: `${sColor}08`,
                    border: `1px solid ${sColor}30`,
                    borderRadius: 8,
                    padding: '8px 10px',
                  }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: 4 }}>
                      <div style={{
                        background: `${sColor}25`,
                        border: `1px solid ${sColor}50`,
                        borderRadius: 4,
                        padding: '1px 6px',
                        fontSize: 8.5,
                        color: sColor,
                        fontFamily: "'DM Mono', monospace",
                        letterSpacing: '0.06em',
                        textTransform: 'uppercase',
                        flexShrink: 0,
                      }}>
                        {pattern.severity}
                      </div>
                      <div style={{ fontSize: 9.5, color: sColor, fontWeight: 600, fontFamily: "'DM Mono', monospace" }}>
                        {pattern.type.replace(/_/g, ' ')}
                      </div>
                    </div>
                    <div style={{ fontSize: 11, color: THEME.textSub, lineHeight: 1.5, marginBottom: 4 }}>
                      {pattern.message}
                    </div>
                    <div style={{ fontSize: 10, color: THEME.textMuted, fontStyle: 'italic', lineHeight: 1.4 }}>
                      → {pattern.fix}
                    </div>
                    {pattern.nodeIds.length > 0 && (
                      <div style={{ display: 'flex', gap: 3, flexWrap: 'wrap', marginTop: 6 }}>
                        {pattern.nodeIds.slice(0, 4).map((nid) => {
                          const n = nodes.find((x) => x.id === nid)
                          const label = n && 'title' in n.data ? (n.data.title as string) : nid.slice(0, 6)
                          return (
                            <button
                              key={nid}
                              onClick={() => onHighlightNode(nid)}
                              style={{
                                background: THEME.bgInput,
                                border: `1px solid ${THEME.border}`,
                                borderRadius: 4,
                                padding: '1px 5px',
                                fontSize: 9,
                                color: THEME.textSub,
                                cursor: 'pointer',
                                fontFamily: "'DM Mono', monospace",
                              }}
                            >
                              {label}
                            </button>
                          )
                        })}
                        {pattern.nodeIds.length > 4 && (
                          <span style={{ fontSize: 9, color: THEME.textMuted, alignSelf: 'center' }}>
                            +{pattern.nodeIds.length - 4}
                          </span>
                        )}
                      </div>
                    )}
                  </div>
                )
              })}
            </div>
          </div>
        )}

        {/* Node Flags */}
        {(() => {
          const allFlags: Array<{ nodeId: string; title: string; flag: import('@/lib/intelligence').NodeFlag }> = []
          intel.nodeIntelligence.forEach((ni) => {
            const n = nodes.find((x) => x.id === ni.nodeId)
            const title = n && 'title' in n.data ? (n.data.title as string) : ni.nodeId.slice(0, 8)
            ni.flags.forEach((f) => allFlags.push({ nodeId: ni.nodeId, title, flag: f }))
          })
          if (allFlags.length === 0) return null
          return (
            <div>
              <div style={{ fontSize: 9.5, color: THEME.textMuted, letterSpacing: '0.1em', marginBottom: 8, textTransform: 'uppercase', fontFamily: "'DM Mono', monospace" }}>
                Node Issues ({allFlags.length})
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 4 }}>
                {allFlags.slice(0, 12).map((item, i) => {
                  const sColor = severityColor(item.flag.severity)
                  return (
                    <div key={i} style={{
                      display: 'flex', alignItems: 'flex-start', gap: 7,
                      padding: '6px 8px',
                      background: THEME.bgInput,
                      border: `1px solid ${THEME.border}`,
                      borderRadius: 7,
                    }}>
                      <div style={{
                        width: 7, height: 7, borderRadius: '50%',
                        background: sColor, flexShrink: 0, marginTop: 3,
                      }} />
                      <div style={{ flex: 1, minWidth: 0 }}>
                        <div style={{ fontSize: 10, color: THEME.text, fontWeight: 600, marginBottom: 2 }}>
                          {item.flag.code.replace(/_/g, ' ')}
                        </div>
                        <div style={{ fontSize: 9.5, color: THEME.textSub, lineHeight: 1.4, marginBottom: 3 }}>
                          {item.flag.message}
                        </div>
                        <div style={{ fontSize: 9, color: THEME.textMuted, fontStyle: 'italic' }}>
                          {item.flag.fix}
                        </div>
                      </div>
                      <button
                        onClick={() => onHighlightNode(item.nodeId)}
                        style={{
                          background: THEME.bgInput, border: `1px solid ${THEME.border}`,
                          borderRadius: 4, padding: '2px 5px', fontSize: 8.5,
                          color: THEME.textSub, cursor: 'pointer', flexShrink: 0,
                          fontFamily: "'DM Mono', monospace",
                          maxWidth: 70, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap',
                        }}
                      >
                        {item.title}
                      </button>
                    </div>
                  )
                })}
                {allFlags.length > 12 && (
                  <div style={{ fontSize: 10, color: THEME.textMuted, textAlign: 'center', padding: '4px 0' }}>
                    +{allFlags.length - 12} more issues
                  </div>
                )}
              </div>
            </div>
          )
        })()}

        {/* All clear state */}
        {intel.patterns.length === 0 && intel.nodeIntelligence.size > 0 && (
          <div style={{
            textAlign: 'center', padding: '18px 12px',
            borderRadius: 10,
            background: intel.score === 100
              ? `linear-gradient(135deg, ${THEME.accent}12 0%, transparent 100%)`
              : 'transparent',
            border: intel.score === 100 ? `1px solid ${THEME.accent}25` : 'none',
          }}>
            {intel.score === 100 ? (
              <>
                <div style={{ fontSize: 22, marginBottom: 6 }}>✦</div>
                <div style={{ fontSize: 12, fontWeight: 700, color: THEME.accent, marginBottom: 4 }}>
                  Perfect Flow
                </div>
                <div style={{ fontSize: 10.5, color: THEME.textMuted, lineHeight: 1.6 }}>
                  Every node connected, every path sound.<br />Ready to export.
                </div>
              </>
            ) : (
              <div style={{ fontSize: 11.5, color: THEME.accent, fontWeight: 600 }}>
                ✓ Flow looks healthy
              </div>
            )}
          </div>
        )}

        {intel.stats.totalNodes === 0 && (
          <div style={{
            textAlign: 'center', padding: '16px 0',
            fontSize: 11, color: THEME.textMuted, lineHeight: 1.6,
          }}>
            Add nodes to analyze your workflow
          </div>
        )}
      </div>
    </div>
  )
}
