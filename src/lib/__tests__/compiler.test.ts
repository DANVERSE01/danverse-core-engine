import { describe, it, expect } from 'vitest'
import { compileWorkflow } from '../compiler'
import type { CanvasNode, CanvasEdge } from '@/types'

function makeNode(id: string, type: CanvasNode['type'], title: string, content = ''): CanvasNode {
  return { id, type, x: 0, y: 0, data: { kind: type, title, content, tags: [] } as CanvasNode['data'] }
}
function makeEdge(from: string, to: string): CanvasEdge {
  return { id: `e_${from}_${to}`, from, fromPort: 'out', to, toPort: 'in', color: '#fff' }
}

describe('compileWorkflow', () => {
  it('returns empty sections for empty canvas', () => {
    const r = compileWorkflow('Test', [], [])
    expect(r.sections).toHaveLength(0)
    expect(r.fullText).toBe('')
    expect(r.workspaceName).toBe('Test')
  })

  it('orders sections: sources before outputs (reverse BFS)', () => {
    const nodes = [
      makeNode('a', 'input', 'Source'),
      makeNode('b', 'logic', 'Transform'),
      makeNode('c', 'output', 'Sink'),
    ]
    const edges = [makeEdge('a','b'), makeEdge('b','c')]
    const r = compileWorkflow('Flow', nodes, edges)
    const ids = r.sections.map((s) => s.nodeId)
    expect(ids.indexOf('a')).toBeLessThan(ids.indexOf('b'))
    expect(ids.indexOf('b')).toBeLessThan(ids.indexOf('c'))
  })

  it('includes all non-group nodes when no output exists', () => {
    const nodes = [makeNode('a', 'prompt', 'P1'), makeNode('b', 'note', 'N1'), makeNode('c', 'logic', 'L1')]
    const r = compileWorkflow('Flow', nodes, [])
    expect(r.sections).toHaveLength(3)
  })

  it('excludes group nodes from compilation', () => {
    const nodes = [makeNode('g', 'group', 'G'), makeNode('a', 'prompt', 'P')]
    const r = compileWorkflow('Flow', nodes, [])
    expect(r.sections.find((s) => s.nodeId === 'g')).toBeUndefined()
    expect(r.sections.find((s) => s.nodeId === 'a')).toBeDefined()
  })

  it('fullText contains node headers and content', () => {
    const nodes = [makeNode('a', 'prompt', 'My Prompt', 'Write a blog post')]
    const r = compileWorkflow('Flow', nodes, [])
    expect(r.fullText).toContain('My Prompt')
    expect(r.fullText).toContain('Write a blog post')
    expect(r.fullText).toContain('[PROMPT]')
  })

  it('handles new node types: condition, loop, variable', () => {
    const nodes = [
      makeNode('c', 'condition', 'Check'),
      makeNode('l', 'loop', 'Each Item'),
      makeNode('v', 'variable', 'Counter'),
    ]
    const r = compileWorkflow('Flow', nodes, [])
    expect(r.sections).toHaveLength(3)
    const kinds = r.sections.map((s) => s.nodeKind)
    expect(kinds).toContain('condition')
    expect(kinds).toContain('loop')
    expect(kinds).toContain('variable')
  })

  it('compiledAt is a valid ISO timestamp', () => {
    const r = compileWorkflow('Flow', [], [])
    expect(() => new Date(r.compiledAt).toISOString()).not.toThrow()
  })
})
