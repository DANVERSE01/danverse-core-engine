import type { CanvasNode, NodeKind, NodeData } from '@/types'
import { NODE_DEFINITIONS } from './constants'
import { makeNodeId } from './id'

// ─────────────────────────────────────────────────────────────────────────────
// Default Node Data by Kind
// ─────────────────────────────────────────────────────────────────────────────

export function makeDefaultNodeData(kind: NodeKind): NodeData {
  const def = NODE_DEFINITIONS[kind]
  const base = { title: def.label, content: '', tags: [] as string[] }

  switch (kind) {
    case 'prompt':    return { kind, ...base }
    case 'note':      return { kind, ...base }
    case 'input':     return { kind, ...base, variableName: '' }
    case 'output':    return { kind, ...base, format: 'text' }
    case 'logic':     return { kind, ...base, operation: '' }
    case 'reference': return { kind, ...base, url: '', sourceLabel: '' }
    case 'image':     return { kind, ...base, imageUrl: '', altText: '', sourcePrompt: '' }
    case 'group':     return { kind, ...base }
    // v1.3 new node kinds
    case 'trigger':   return { kind, ...base, triggerType: 'manual' }
    case 'connector': return { kind, ...base, service: '', serviceCategory: '', operation: '', authType: 'none' }
    case 'webhook':   return { kind, ...base, endpoint: '', method: 'POST' }
    // v1.4 logic nodes
    case 'condition': return { kind, ...base, expression: '', trueBranch: 'True', falseBranch: 'False' }
    case 'loop':      return { kind, ...base, iterateOver: '', itemVar: 'item', maxIterations: 100 }
    case 'variable':  return { kind, ...base, variableName: '', defaultValue: '', scope: 'flow' as const }
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Node Factory
// ─────────────────────────────────────────────────────────────────────────────

export function createNode(
  kind: NodeKind,
  x: number,
  y: number,
  overrides: Partial<NodeData> = {}
): CanvasNode {
  const def = NODE_DEFINITIONS[kind]
  const data = { ...makeDefaultNodeData(kind), ...overrides } as NodeData

  return {
    id: makeNodeId(),
    type: kind,
    x,
    y,
    width: def.defaultWidth,
    height: def.defaultHeight,
    data,
  }
}
