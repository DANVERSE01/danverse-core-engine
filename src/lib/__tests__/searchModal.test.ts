import { describe, it, expect } from 'vitest'
import type { CanvasNode } from '@/types'

// ─────────────────────────────────────────────────────────────────────────────
// SearchModal scoreNode unit tests (FIX 4)
// We extract/duplicate the scoring logic here to test it in isolation.
// The actual SearchModal component uses the same logic.
// ─────────────────────────────────────────────────────────────────────────────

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

  const data = node.data
  if ('expression'   in data && typeof (data as { expression: string }).expression   === 'string' && (data as { expression: string }).expression.toLowerCase().includes(lq))   score += 12
  if ('variableName' in data && typeof (data as { variableName: string }).variableName === 'string' && (data as { variableName: string }).variableName.toLowerCase().includes(lq)) score += 15
  if ('iterateOver'  in data && typeof (data as { iterateOver: string }).iterateOver   === 'string' && (data as { iterateOver: string }).iterateOver.toLowerCase().includes(lq))  score += 10
  if ('endpoint'     in data && typeof (data as { endpoint: string }).endpoint         === 'string' && (data as { endpoint: string }).endpoint.toLowerCase().includes(lq))         score += 8
  if ('service'      in data && typeof (data as { service: string }).service           === 'string' && (data as { service: string }).service.toLowerCase().includes(lq))           score += 10
  if ('schedule'     in data && typeof (data as { schedule: string }).schedule         === 'string' && (data as { schedule: string }).schedule.toLowerCase().includes(lq))         score += 8

  return score
}

function makeNode(type: CanvasNode['type'], data: object): CanvasNode {
  return {
    id: `node_${type}`,
    type,
    x: 0, y: 0,
    data: { kind: type, title: `${type} node`, content: '', tags: [], ...data } as CanvasNode['data'],
  }
}

describe('scoreNode — type-specific field scoring (FIX 4)', () => {
  it('finds condition node by expression value', () => {
    const node = makeNode('condition', { expression: 'status === "approved"' })
    const score = scoreNode(node, 'approved')
    expect(score).toBeGreaterThan(0)
  })

  it('finds variable node by variableName', () => {
    const node = makeNode('variable', { variableName: 'userToken', title: 'Set Token' })
    const score = scoreNode(node, 'userToken')
    expect(score).toBeGreaterThanOrEqual(15) // variableName weight
  })

  it('finds webhook node by endpoint URL', () => {
    const node = makeNode('webhook', { endpoint: 'https://api.github.com/repos', method: 'GET' })
    const score = scoreNode(node, 'github')
    expect(score).toBeGreaterThan(0)
  })

  it('finds connector node by service name', () => {
    const node = makeNode('connector', { service: 'salesforce', operation: 'createLead' })
    const score = scoreNode(node, 'salesforce')
    expect(score).toBeGreaterThanOrEqual(10) // service weight
  })

  it('finds trigger node by schedule expression', () => {
    const node = makeNode('trigger', { schedule: '0 9 * * 1', triggerType: 'schedule' })
    const score = scoreNode(node, '0 9')
    expect(score).toBeGreaterThan(0)
  })

  it('finds loop node by iterateOver field', () => {
    const node = makeNode('loop', { iterateOver: 'customer_records', itemVar: 'item' })
    const score = scoreNode(node, 'customer')
    expect(score).toBeGreaterThanOrEqual(10) // iterateOver weight
  })

  it('returns 0 for no match', () => {
    const node = makeNode('prompt', { title: 'My Prompt', content: 'summarise this' })
    const score = scoreNode(node, 'nonexistent_xyz_query')
    expect(score).toBe(0)
  })

  it('title prefix match scores higher than content match', () => {
    const nodeTitle   = makeNode('note', { title: 'Approval Check' })
    const nodeContent = makeNode('note', { title: 'Something else', content: 'Approval Check needed' })
    const scoreT = scoreNode(nodeTitle,   'approval')
    const scoreC = scoreNode(nodeContent, 'approval')
    expect(scoreT).toBeGreaterThan(scoreC)
  })
})
