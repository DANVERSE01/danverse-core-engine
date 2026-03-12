import { describe, it, expect } from 'vitest'
import { analyzeFlowIntelligence } from '../intelligence'
import type { CanvasNode, CanvasEdge } from '@/types'

// ── Fixtures ──────────────────────────────────────────────────────────────────

function makeNode(id: string, type: CanvasNode['type'], extras: Partial<CanvasNode['data']> = {}): CanvasNode {
  const baseData = { kind: type, title: type, content: '', tags: [] } as CanvasNode['data']
  return { id, type, x: 0, y: 0, data: { ...baseData, ...extras } as CanvasNode['data'] }
}

function makeEdge(from: string, to: string): CanvasEdge {
  return { id: `e_${from}_${to}`, from, fromPort: 'out', to, toPort: 'in', color: '#fff' }
}

// ── Empty canvas ─────────────────────────────────────────────────────────────

describe('analyzeFlowIntelligence — empty canvas', () => {
  it('returns score 0 and grade F for empty graph', () => {
    const result = analyzeFlowIntelligence([], [])
    expect(result.score).toBe(0)
    expect(result.grade).toBe('F')
    expect(result.patterns).toHaveLength(0)
    expect(result.stats.totalNodes).toBe(0)
  })
})

// ── Pattern 1: cycle ──────────────────────────────────────────────────────────

describe('pattern: cycle', () => {
  it('detects a 2-node cycle', () => {
    const nodes = [makeNode('a', 'logic'), makeNode('b', 'logic')]
    const edges = [makeEdge('a', 'b'), makeEdge('b', 'a')]
    const result = analyzeFlowIntelligence(nodes, edges)
    const cycle = result.patterns.find((p) => p.type === 'cycle')
    expect(cycle).toBeDefined()
    expect(cycle?.severity).toBe('critical')
    expect(result.score).toBeLessThan(75) // −25 for critical
  })

  it('does not detect cycle in a straight chain', () => {
    const nodes = [makeNode('a', 'input'), makeNode('b', 'logic'), makeNode('c', 'output')]
    const edges = [makeEdge('a', 'b'), makeEdge('b', 'c')]
    const result = analyzeFlowIntelligence(nodes, edges)
    expect(result.patterns.find((p) => p.type === 'cycle')).toBeUndefined()
  })
})

// ── Pattern 2: no_entry ───────────────────────────────────────────────────────

describe('pattern: no_entry', () => {
  it('flags missing Input/Trigger when flow has multiple nodes', () => {
    const nodes = [makeNode('a', 'logic'), makeNode('b', 'output')]
    const edges = [makeEdge('a', 'b')]
    const result = analyzeFlowIntelligence(nodes, edges)
    expect(result.patterns.find((p) => p.type === 'no_entry')).toBeDefined()
  })

  it('does NOT flag single-node canvas', () => {
    const nodes = [makeNode('a', 'prompt')]
    const result = analyzeFlowIntelligence(nodes, [])
    expect(result.patterns.find((p) => p.type === 'no_entry')).toBeUndefined()
  })

  it('does NOT flag when trigger node exists', () => {
    const nodes = [makeNode('a', 'trigger'), makeNode('b', 'output')]
    const edges = [makeEdge('a', 'b')]
    const result = analyzeFlowIntelligence(nodes, edges)
    expect(result.patterns.find((p) => p.type === 'no_entry')).toBeUndefined()
  })
})

// ── Pattern 3: no_exit ────────────────────────────────────────────────────────

describe('pattern: no_exit', () => {
  it('flags missing Output node when flow has 2+ non-note nodes', () => {
    const nodes = [makeNode('a', 'input'), makeNode('b', 'logic')]
    const edges = [makeEdge('a', 'b')]
    const result = analyzeFlowIntelligence(nodes, edges)
    expect(result.patterns.find((p) => p.type === 'no_exit')).toBeDefined()
  })

  it('does NOT flag when output node exists', () => {
    const nodes = [makeNode('a', 'input'), makeNode('b', 'output')]
    const edges = [makeEdge('a', 'b')]
    const result = analyzeFlowIntelligence(nodes, edges)
    expect(result.patterns.find((p) => p.type === 'no_exit')).toBeUndefined()
  })
})

// ── Pattern 4: orphan_cluster ─────────────────────────────────────────────────

describe('pattern: orphan_cluster', () => {
  it('detects 2 fully disconnected non-note clusters', () => {
    const nodes = [
      makeNode('a', 'input'), makeNode('b', 'output'),
      makeNode('c', 'logic'), makeNode('d', 'prompt'),
    ]
    const edges = [makeEdge('a', 'b')]  // c and d are isolated
    const result = analyzeFlowIntelligence(nodes, edges)
    expect(result.patterns.find((p) => p.type === 'orphan_cluster')).toBeDefined()
  })

  it('notes do not count as orphan clusters', () => {
    const nodes = [makeNode('a', 'input'), makeNode('b', 'output'), makeNode('c', 'note')]
    const edges = [makeEdge('a', 'b')]
    const result = analyzeFlowIntelligence(nodes, edges)
    expect(result.patterns.find((p) => p.type === 'orphan_cluster')).toBeUndefined()
  })
})

// ── Pattern 5: long_chain ─────────────────────────────────────────────────────

describe('pattern: long_chain', () => {
  it('flags a chain longer than 8 hops', () => {
    const nodes = Array.from({ length: 10 }, (_, i) => makeNode(`n${i}`, 'logic'))
    const edges = nodes.slice(0, -1).map((n, i) => makeEdge(n.id, nodes[i + 1].id))
    const result = analyzeFlowIntelligence(nodes, edges)
    expect(result.patterns.find((p) => p.type === 'long_chain')).toBeDefined()
  })

  it('does not flag a chain of 4 nodes', () => {
    const nodes = [makeNode('a', 'input'), makeNode('b', 'logic'), makeNode('c', 'logic'), makeNode('d', 'output')]
    const edges = [makeEdge('a','b'), makeEdge('b','c'), makeEdge('c','d')]
    const result = analyzeFlowIntelligence(nodes, edges)
    expect(result.patterns.find((p) => p.type === 'long_chain')).toBeUndefined()
  })
})

// ── Pattern 6: agent_chain ────────────────────────────────────────────────────

describe('pattern: agent_chain', () => {
  it('flags 3+ Logic→Logic edges', () => {
    const nodes = [makeNode('a', 'logic'), makeNode('b', 'logic'), makeNode('c', 'logic'), makeNode('d', 'logic')]
    const edges = [makeEdge('a','b'), makeEdge('b','c'), makeEdge('c','d')]
    const result = analyzeFlowIntelligence(nodes, edges)
    expect(result.patterns.find((p) => p.type === 'agent_chain')).toBeDefined()
  })

  it('does not flag 2 Logic→Logic edges', () => {
    const nodes = [makeNode('a', 'logic'), makeNode('b', 'logic'), makeNode('c', 'logic')]
    const edges = [makeEdge('a','b'), makeEdge('b','c')]
    const result = analyzeFlowIntelligence(nodes, edges)
    expect(result.patterns.find((p) => p.type === 'agent_chain')).toBeUndefined()
  })
})

// ── Pattern 7: connector_no_auth ──────────────────────────────────────────────

describe('pattern: connector_no_auth', () => {
  it('flags connector nodes with authType = none', () => {
    const node = makeNode('c1', 'connector', { service: 'slack', serviceCategory: 'comms', operation: 'send', authType: 'none' } as never)
    const result = analyzeFlowIntelligence([node], [])
    expect(result.patterns.find((p) => p.type === 'connector_no_auth')).toBeDefined()
  })

  it('does not flag connector with apikey auth', () => {
    const node = makeNode('c1', 'connector', { service: 'stripe', serviceCategory: 'payments', operation: 'charge', authType: 'apikey' } as never)
    const result = analyzeFlowIntelligence([node], [])
    expect(result.patterns.find((p) => p.type === 'connector_no_auth')).toBeUndefined()
  })
})

// ── Score + Grade ─────────────────────────────────────────────────────────────

describe('score and grade', () => {
  it('gives grade A for a clean well-structured flow', () => {
    const nodes = [
      makeNode('trig', 'trigger'), makeNode('log', 'logic'),
      makeNode('con', 'connector', { service: 'slack', serviceCategory: 'comms', operation: 'send', authType: 'apikey' } as never),
      makeNode('out', 'output'),
    ]
    const edges = [makeEdge('trig','log'), makeEdge('log','con'), makeEdge('con','out')]
    const result = analyzeFlowIntelligence(nodes, edges)
    expect(result.score).toBeGreaterThanOrEqual(75)
    expect(['A', 'B']).toContain(result.grade)
  })

  it('grade F when score < 40', () => {
    // cycle + no_entry + no_exit = −25 − 25 − 25 = 25
    const nodes = [makeNode('a', 'logic'), makeNode('b', 'logic'), makeNode('c', 'logic')]
    const edges = [makeEdge('a','b'), makeEdge('b','c'), makeEdge('c','a')]
    const result = analyzeFlowIntelligence(nodes, edges)
    expect(result.grade).toBe('F')
  })

  it('longestPath stat is correct', () => {
    const nodes = [makeNode('a', 'input'), makeNode('b', 'logic'), makeNode('c', 'logic'), makeNode('d', 'output')]
    const edges = [makeEdge('a','b'), makeEdge('b','c'), makeEdge('c','d')]
    const result = analyzeFlowIntelligence(nodes, edges)
    expect(result.stats.longestPath).toBe(3)
  })

  it('automationNodes stat counts trigger/connector/webhook/condition/loop/variable', () => {
    const nodes = [
      makeNode('t', 'trigger'), makeNode('c', 'connector'), makeNode('w', 'webhook'),
      makeNode('cond', 'condition'), makeNode('l', 'loop'), makeNode('v', 'variable'),
    ]
    const result = analyzeFlowIntelligence(nodes, [])
    expect(result.stats.automationNodes).toBe(6)
  })
})
