import type { CanvasNode, CanvasEdge, CompilationResult, CompilationSection } from '@/types'
import { NODE_DEFINITIONS } from './constants'

// ─────────────────────────────────────────────────────────────────────────────
// Workflow Compiler
// Traverses the graph from output nodes backwards, assembles structured output.
// ─────────────────────────────────────────────────────────────────────────────

export function compileWorkflow(
  workspaceName: string,
  nodes: CanvasNode[],
  edges: CanvasEdge[]
): CompilationResult {
  const outputNodes = nodes.filter((n) => n.type === 'output')

  // Build reverse adjacency map (to → [from])
  const reverseEdges: Record<string, string[]> = {}
  edges.forEach((e) => {
    if (!reverseEdges[e.to]) reverseEdges[e.to] = []
    reverseEdges[e.to].push(e.from)
  })

  // BFS backwards from all output nodes, then reverse for reading order
  const visited = new Set<string>()
  const orderedIds: string[] = []

  function collect(nodeId: string): void {
    if (visited.has(nodeId)) return
    visited.add(nodeId)
    ;(reverseEdges[nodeId] ?? []).forEach((fromId) => collect(fromId))
    orderedIds.push(nodeId)
  }

  if (outputNodes.length > 0) {
    outputNodes.forEach((n) => collect(n.id))
  } else {
    // No output nodes — traverse all in rough topological order
    nodes.forEach((n) => collect(n.id))
  }

  const sections: CompilationSection[] = []

  orderedIds.forEach((id) => {
    const node = nodes.find((n) => n.id === id)
    if (!node) return
    const def = NODE_DEFINITIONS[node.type]
    if (!def) return
    // Group nodes are containers — skip them in compiled output
    if (def.isContainer) return

    const title = ('title' in node.data ? node.data.title : '') || def.label
    const content = ('content' in node.data ? node.data.content : '') || ''
    const tags = ('tags' in node.data ? node.data.tags : []) || []

    sections.push({
      nodeId: node.id,
      nodeKind: node.type,
      title,
      content,
      tags,
    })
  })

  const fullText = sections
    .map((s) => {
      const def = NODE_DEFINITIONS[s.nodeKind]
      const header = `[${def.label.toUpperCase()}] ${s.title}`
      const body = s.content ? `\n${s.content}` : ''
      const tagLine =
        s.tags.length > 0 ? `\nTags: ${s.tags.join(', ')}` : ''
      return header + body + tagLine
    })
    .join('\n\n---\n\n')

  return {
    workspaceName,
    compiledAt: new Date().toISOString(),
    sections,
    fullText,
  }
}
