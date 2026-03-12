import { describe, it, expect, vi, beforeEach } from 'vitest'
import { exportAsN8nJSON, exportAsOpenAITools, exportAsMCPManifest } from '../export'
import type { CanvasNode, CanvasEdge } from '@/types'

// ── Fixtures ──────────────────────────────────────────────────────────────────

function makeNode(id: string, type: CanvasNode['type'], data: Partial<CanvasNode['data']> = {}): CanvasNode {
  const base = { kind: type, title: `${type} node`, content: '', tags: [] } as CanvasNode['data']
  return { id, type, x: 0, y: 0, data: { ...base, ...data } as CanvasNode['data'] }
}
function makeEdge(from: string, to: string): CanvasEdge {
  return { id: `e_${from}_${to}`, from, fromPort: 'out', to, toPort: 'in', color: '#fff' }
}

// Capture downloaded blobs
let lastBlob: { content: string; filename: string } | null = null

beforeEach(() => {
  lastBlob = null
  const mockA = { href: '', download: '', click: vi.fn() }
  vi.spyOn(document, 'createElement').mockImplementation((tag: string) => {
    if (tag === 'a') return mockA as unknown as HTMLAnchorElement
    return document.createElement(tag)
  })
  vi.spyOn(globalThis, 'Blob').mockImplementation((parts?: BlobPart[], opts?: BlobPropertyBag) => {
    lastBlob = { content: (parts?.[0] ?? '') as string, filename: '' }
    return { type: opts?.type ?? '' } as Blob
  })
})

// ── n8n Export ────────────────────────────────────────────────────────────────

describe('exportAsN8nJSON', () => {
  it('produces valid n8n workflow structure', () => {
    const nodes = [makeNode('n1', 'trigger'), makeNode('n2', 'prompt'), makeNode('n3', 'output')]
    const edges = [makeEdge('n1', 'n2'), makeEdge('n2', 'n3')]
    exportAsN8nJSON('My Flow', nodes, edges)
    const data = JSON.parse(lastBlob!.content)
    expect(data.name).toBe('My Flow')
    expect(Array.isArray(data.nodes)).toBe(true)
    expect(data.nodes).toHaveLength(3)
    expect(typeof data.connections).toBe('object')
    expect(data.active).toBe(false)
  })

  it('assigns UUID-format IDs to n8n nodes', () => {
    const nodes = [makeNode('danverse_id_abc', 'prompt')]
    exportAsN8nJSON('Test', nodes, [])
    const data = JSON.parse(lastBlob!.content)
    expect(data.nodes[0].id).not.toBe('danverse_id_abc')
    expect(data.nodes[0].id).toMatch(/test-uuid-\d+/)
  })

  it('maps trigger → n8n-nodes-base.webhook', () => {
    const nodes = [makeNode('t1', 'trigger')]
    exportAsN8nJSON('Test', nodes, [])
    const data = JSON.parse(lastBlob!.content)
    expect(data.nodes[0].type).toBe('n8n-nodes-base.webhook')
  })

  it('maps trigger with schedule → n8n-nodes-base.cron', () => {
    const nodes = [makeNode('t1', 'trigger', { triggerType: 'schedule', schedule: '0 9 * * 1' } as never)]
    exportAsN8nJSON('Test', nodes, [])
    const data = JSON.parse(lastBlob!.content)
    expect(data.nodes[0].type).toBe('n8n-nodes-base.cron')
  })

  it('maps condition → n8n-nodes-base.if', () => {
    const nodes = [makeNode('c1', 'condition')]
    exportAsN8nJSON('Test', nodes, [])
    const data = JSON.parse(lastBlob!.content)
    expect(data.nodes[0].type).toBe('n8n-nodes-base.if')
  })

  it('maps loop → n8n-nodes-base.splitInBatches', () => {
    const nodes = [makeNode('l1', 'loop')]
    exportAsN8nJSON('Test', nodes, [])
    const data = JSON.parse(lastBlob!.content)
    expect(data.nodes[0].type).toBe('n8n-nodes-base.splitInBatches')
  })

  it('maps variable → n8n-nodes-base.set', () => {
    const nodes = [makeNode('v1', 'variable')]
    exportAsN8nJSON('Test', nodes, [])
    const data = JSON.parse(lastBlob!.content)
    expect(data.nodes[0].type).toBe('n8n-nodes-base.set')
  })

  it('deduplicates node names in connections', () => {
    const nodes = [
      makeNode('a', 'prompt', { title: 'Prompt' } as never),
      makeNode('b', 'prompt', { title: 'Prompt' } as never),
    ]
    const edges = [makeEdge('a', 'b')]
    exportAsN8nJSON('Test', nodes, edges)
    const data = JSON.parse(lastBlob!.content)
    const names = data.nodes.map((n: { name: string }) => n.name)
    expect(new Set(names).size).toBe(2)   // unique names
    const connKeys = Object.keys(data.connections)
    expect(connKeys.length).toBe(1)
  })

  it('builds correct connections object (name-keyed)', () => {
    const nodes = [makeNode('a', 'trigger', { title: 'Start' } as never), makeNode('b', 'output', { title: 'End' } as never)]
    const edges = [makeEdge('a', 'b')]
    exportAsN8nJSON('Test', nodes, edges)
    const data = JSON.parse(lastBlob!.content)
    expect(data.connections['Start']).toBeDefined()
    expect(data.connections['Start'].main[0][0].node).toBe('End')
    expect(data.connections['Start'].main[0][0].type).toBe('main')
  })
})

// ── OpenAI Tools Export ───────────────────────────────────────────────────────

describe('exportAsOpenAITools', () => {
  it('exports webhook nodes as tools', () => {
    const nodes = [makeNode('w1', 'webhook', { endpoint: 'https://api.test.com', method: 'POST' } as never)]
    exportAsOpenAITools('Test', nodes)
    const data = JSON.parse(lastBlob!.content)
    expect(Array.isArray(data.tools)).toBe(true)
    expect(data.tools).toHaveLength(1)
    expect(data.tools[0].type).toBe('function')
  })

  it('includes required[] array and additionalProperties: false', () => {
    const nodes = [makeNode('w1', 'webhook', { content: 'Send {message} to {channel}' } as never)]
    exportAsOpenAITools('Test', nodes)
    const data = JSON.parse(lastBlob!.content)
    const params = data.tools[0].function.parameters
    expect(Array.isArray(params.required)).toBe(true)
    expect(params.additionalProperties).toBe(false)
  })

  it('derives parameter names from {token} placeholders', () => {
    const nodes = [makeNode('o1', 'output', { content: 'Reply with {summary} and {action}', title: 'Responder' } as never)]
    exportAsOpenAITools('Test', nodes)
    const data = JSON.parse(lastBlob!.content)
    const props = data.tools[0].function.parameters.properties
    expect(props['summary']).toBeDefined()
    expect(props['action']).toBeDefined()
  })

  it('returns warning (no download) when no eligible nodes', () => {
    const nodes = [makeNode('p1', 'prompt')]  // prompts are not exported as tools
    exportAsOpenAITools('Test', nodes)
    expect(lastBlob).toBeNull()  // no blob = no download triggered
  })
})

// ── MCP Manifest Export ───────────────────────────────────────────────────────

describe('exportAsMCPManifest', () => {
  it('exports correct protocolVersion and serverInfo', () => {
    const nodes = [makeNode('w1', 'webhook', { endpoint: 'https://test.com', method: 'GET' } as never)]
    exportAsMCPManifest('My Server', nodes)
    const data = JSON.parse(lastBlob!.content)
    expect(data.protocolVersion).toBe('2024-11-05')
    expect(data.serverInfo.name).toBe('my_server')
    expect(data.serverInfo.version).toBe('1.0.0')
  })

  it('includes capabilities block with tools and resources', () => {
    const nodes = [makeNode('w1', 'webhook') ]
    exportAsMCPManifest('Test', nodes)
    const data = JSON.parse(lastBlob!.content)
    expect(data.capabilities.tools).toBeDefined()
    expect(data.capabilities.resources).toBeDefined()
  })

  it('maps connector nodes to tools', () => {
    const nodes = [makeNode('c1', 'connector', { service: 'slack', serviceCategory: 'comms', operation: 'sendMessage', authType: 'apikey' } as never)]
    exportAsMCPManifest('Test', nodes)
    const data = JSON.parse(lastBlob!.content)
    expect(data.tools[0].inputSchema.properties['params']).toBeDefined()
  })

  it('returns warning when no eligible nodes', () => {
    exportAsMCPManifest('Test', [makeNode('p1', 'prompt')])
    expect(lastBlob).toBeNull()
  })
})

// ── FIX 2: condition/loop branch output index tests ───────────────────────────

describe('n8n branch output index (FIX 2)', () => {
  function makeEdgeWithPort(from: string, to: string, fromPort: string): CanvasEdge {
    return { id: `e_${from}_${to}`, from, fromPort, to, toPort: 'in', color: '#fff' }
  }

  it('condition node true branch goes to connections[name].main[0]', () => {
    const nodes = [
      makeNode('c1', 'condition', { title: 'Branch' } as never),
      makeNode('t1', 'output',    { title: 'True Out' } as never),
    ]
    const edges = [makeEdgeWithPort('c1', 't1', 'true')]
    exportAsN8nJSON('Test', nodes, edges)
    const data = JSON.parse(lastBlob!.content)
    expect(data.connections['Branch'].main[0][0].node).toBe('True Out')
  })

  it('condition node false branch goes to connections[name].main[1]', () => {
    const nodes = [
      makeNode('c1', 'condition', { title: 'Branch' } as never),
      makeNode('f1', 'output',    { title: 'False Out' } as never),
    ]
    const edges = [makeEdgeWithPort('c1', 'f1', 'false')]
    exportAsN8nJSON('Test', nodes, edges)
    const data = JSON.parse(lastBlob!.content)
    expect(data.connections['Branch'].main[1][0].node).toBe('False Out')
  })

  it('condition node both branches routed to correct main[] slots', () => {
    const nodes = [
      makeNode('c1', 'condition', { title: 'If'       } as never),
      makeNode('t1', 'output',    { title: 'Yes'      } as never),
      makeNode('f1', 'output',    { title: 'No'       } as never),
    ]
    const edges = [
      makeEdgeWithPort('c1', 't1', 'true'),
      makeEdgeWithPort('c1', 'f1', 'false'),
    ]
    exportAsN8nJSON('Test', nodes, edges)
    const data = JSON.parse(lastBlob!.content)
    expect(data.connections['If'].main[0][0].node).toBe('Yes')
    expect(data.connections['If'].main[1][0].node).toBe('No')
  })

  it('loop node done branch goes to connections[name].main[1]', () => {
    const nodes = [
      makeNode('l1', 'loop',   { title: 'Each Item' } as never),
      makeNode('d1', 'output', { title: 'After Loop'} as never),
    ]
    const edges = [makeEdgeWithPort('l1', 'd1', 'done')]
    exportAsN8nJSON('Test', nodes, edges)
    const data = JSON.parse(lastBlob!.content)
    expect(data.connections['Each Item'].main[1][0].node).toBe('After Loop')
  })

  it('loop node item branch stays in main[0]', () => {
    const nodes = [
      makeNode('l1', 'loop',   { title: 'Loop' } as never),
      makeNode('p1', 'prompt', { title: 'Body' } as never),
    ]
    const edges = [makeEdgeWithPort('l1', 'p1', 'item')]
    exportAsN8nJSON('Test', nodes, edges)
    const data = JSON.parse(lastBlob!.content)
    expect(data.connections['Loop'].main[0][0].node).toBe('Body')
  })
})

// ── FIX 5: condition/loop/variable in OpenAI/MCP exports ─────────────────────

describe('exportAsOpenAITools — new node types (FIX 5)', () => {
  it('exports condition node as branch_on_condition tool', () => {
    const nodes = [makeNode('c1', 'condition', { expression: 'status === "ok"' } as never)]
    exportAsOpenAITools('Test', nodes)
    const data = JSON.parse(lastBlob!.content)
    expect(data.tools[0].function.name).toBe('branch_on_condition')
    expect(data.tools[0].function.parameters.properties['expression']).toBeDefined()
  })

  it('exports loop node as iterate_over tool with items array', () => {
    const nodes = [makeNode('l1', 'loop', { iterateOver: 'records' } as never)]
    exportAsOpenAITools('Test', nodes)
    const data = JSON.parse(lastBlob!.content)
    expect(data.tools[0].function.name).toBe('iterate_over')
    expect(data.tools[0].function.parameters.properties['items']).toBeDefined()
  })

  it('exports variable node as set_variable tool', () => {
    const nodes = [makeNode('v1', 'variable', { variableName: 'counter' } as never)]
    exportAsOpenAITools('Test', nodes)
    const data = JSON.parse(lastBlob!.content)
    expect(data.tools[0].function.name).toBe('set_variable')
    expect(data.tools[0].function.parameters.properties['name']).toBeDefined()
  })
})

describe('exportAsMCPManifest — new node types (FIX 5)', () => {
  it('exports condition node as branch_on_condition MCP tool', () => {
    const nodes = [makeNode('c1', 'condition', { expression: 'x > 0' } as never)]
    exportAsMCPManifest('Test', nodes)
    const data = JSON.parse(lastBlob!.content)
    expect(data.tools[0].name).toBe('branch_on_condition')
    expect(data.tools[0].inputSchema.properties['expression']).toBeDefined()
  })

  it('exports loop node as iterate_over MCP tool with items', () => {
    const nodes = [makeNode('l1', 'loop', { iterateOver: 'items', maxIterations: 100 } as never)]
    exportAsMCPManifest('Test', nodes)
    const data = JSON.parse(lastBlob!.content)
    expect(data.tools[0].name).toBe('iterate_over')
    expect(data.tools[0].inputSchema.properties['items']).toBeDefined()
  })

  it('exports variable node as set_variable MCP tool', () => {
    const nodes = [makeNode('v1', 'variable', { variableName: 'token', scope: 'flow' } as never)]
    exportAsMCPManifest('Test', nodes)
    const data = JSON.parse(lastBlob!.content)
    expect(data.tools[0].name).toBe('set_variable')
    expect(data.tools[0].inputSchema.properties['name']).toBeDefined()
  })
})
