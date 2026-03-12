// ─────────────────────────────────────────────────────────────────────────────
// DANVERSE-SYSTEM — Component Intelligence Layer  v1.3
//
// Graph analysis engine inspired by ai-bom/n8n_scanner.py and risk_scorer.py.
// Performs topological analysis, cycle detection, reachability analysis,
// per-node flag generation, and graph-level pattern detection.
// ─────────────────────────────────────────────────────────────────────────────

import type { CanvasNode, CanvasEdge } from '@/types'

// ── Types ─────────────────────────────────────────────────────────────────────

export type IssueSeverity = 'critical' | 'high' | 'medium' | 'low'

export interface NodeFlag {
  code: string
  severity: IssueSeverity
  message: string
  fix: string
}

export interface NodeIntelligence {
  nodeId: string
  score: number          // 0-100
  flags: NodeFlag[]
  isOrphan: boolean
  isUnreachable: boolean
}

export type GraphPatternType =
  | 'cycle'
  | 'no_entry'
  | 'no_exit'
  | 'orphan_cluster'
  | 'long_chain'
  | 'agent_chain'
  | 'connector_no_auth'

export interface GraphPattern {
  type: GraphPatternType
  severity: IssueSeverity
  nodeIds: string[]
  message: string
  fix: string
}

export interface FlowIntelligence {
  score: number          // 0-100
  grade: 'A' | 'B' | 'C' | 'D' | 'F'
  nodeIntelligence: Map<string, NodeIntelligence>
  patterns: GraphPattern[]
  stats: {
    totalNodes: number
    connectedNodes: number
    orphanCount: number
    longestPath: number
    automationNodes: number
    entryPoints: string[]
    exitPoints: string[]
  }
}

// ── Helper: Color utilities ───────────────────────────────────────────────────

export function gradeColor(grade: string): string {
  switch (grade) {
    case 'A': return '#00e5b4'
    case 'B': return '#34d399'
    case 'C': return '#f59e0b'
    case 'D': return '#fb923c'
    case 'F': return '#ff4757'
    default:  return '#64748b'
  }
}

export function scoreToColor(score: number): string {
  if (score >= 90) return '#00e5b4'
  if (score >= 75) return '#34d399'
  if (score >= 60) return '#f59e0b'
  if (score >= 40) return '#fb923c'
  return '#ff4757'
}

export function severityColor(severity: IssueSeverity): string {
  switch (severity) {
    case 'critical': return '#ff4757'
    case 'high':     return '#fb923c'
    case 'medium':   return '#f59e0b'
    case 'low':      return '#64748b'
  }
}

// ── Core Analysis ──────────────────────────────────────────────────────────────

export function analyzeFlowIntelligence(
  nodes: CanvasNode[],
  edges: CanvasEdge[]
): FlowIntelligence {
  const flowNodes = nodes.filter((n) => n.type !== 'group')

  if (flowNodes.length === 0) {
    return {
      score: 0,
      grade: 'F',
      nodeIntelligence: new Map(),
      patterns: [],
      stats: {
        totalNodes: 0,
        connectedNodes: 0,
        orphanCount: 0,
        longestPath: 0,
        automationNodes: 0,
        entryPoints: [],
        exitPoints: [],
      },
    }
  }

  // ── Build adjacency structures ───────────────────────────────────────────
  const adjOut   = new Map<string, string[]>() // node → successors
  const adjIn    = new Map<string, string[]>() // node → predecessors
  const inDegree = new Map<string, number>()

  flowNodes.forEach((n) => {
    adjOut.set(n.id, [])
    adjIn.set(n.id, [])
    inDegree.set(n.id, 0)
  })

  edges.forEach((e) => {
    if (adjOut.has(e.from) && adjOut.has(e.to)) {
      adjOut.get(e.from)!.push(e.to)
      adjIn.get(e.to)!.push(e.from)
      inDegree.set(e.to, (inDegree.get(e.to) ?? 0) + 1)
    }
  })

  // ── Kahn's topological sort + cycle detection ────────────────────────────
  const queue: string[] = []
  const inDegreeCopy = new Map(inDegree)
  flowNodes.forEach((n) => {
    if ((inDegreeCopy.get(n.id) ?? 0) === 0) queue.push(n.id)
  })

  const topoOrder: string[] = []
  while (queue.length > 0) {
    const id = queue.shift()!
    topoOrder.push(id)
    adjOut.get(id)!.forEach((succ) => {
      const d = (inDegreeCopy.get(succ) ?? 0) - 1
      inDegreeCopy.set(succ, d)
      if (d === 0) queue.push(succ)
    })
  }

  const hasCycle = topoOrder.length < flowNodes.length
  const cycleNodeIds = hasCycle
    ? flowNodes.filter((n) => !topoOrder.includes(n.id)).map((n) => n.id)
    : []

  // ── Longest path via DP on topo order ───────────────────────────────────
  const dist = new Map<string, number>()
  topoOrder.forEach((id) => dist.set(id, 0))
  topoOrder.forEach((id) => {
    const d = dist.get(id) ?? 0
    adjOut.get(id)!.forEach((succ) => {
      if ((dist.get(succ) ?? 0) < d + 1) dist.set(succ, d + 1)
    })
  })
  const longestPath = Math.max(0, ...Array.from(dist.values()))

  // ── BFS reachability from entry nodes ───────────────────────────────────
  const entryNodes = flowNodes.filter((n) => n.type === 'input' || n.type === 'trigger')
  const reachableFromEntries = new Set<string>()
  const bfsQueue = entryNodes.map((n) => n.id)
  bfsQueue.forEach((id) => reachableFromEntries.add(id))
  while (bfsQueue.length > 0) {
    const id = bfsQueue.shift()!
    adjOut.get(id)!.forEach((succ) => {
      if (!reachableFromEntries.has(succ)) {
        reachableFromEntries.add(succ)
        bfsQueue.push(succ)
      }
    })
  }

  // ── Connected set (any edge) ─────────────────────────────────────────────
  const connectedNodes = new Set<string>()
  edges.forEach((e) => {
    if (adjOut.has(e.from)) connectedNodes.add(e.from)
    if (adjOut.has(e.to))   connectedNodes.add(e.to)
  })

  // ── Per-node analysis ─────────────────────────────────────────────────────
  const nodeIntelligence = new Map<string, NodeIntelligence>()

  flowNodes.forEach((node) => {
    const flags: NodeFlag[] = []
    const isOrphan      = !connectedNodes.has(node.id)
    const isUnreachable = !isOrphan && !reachableFromEntries.has(node.id)

    // empty_content
    const content = 'content' in node.data ? (node.data.content as string) : ''
    if ((node.type === 'prompt' || node.type === 'logic') && content.trim().length < 10) {
      flags.push({
        code: 'empty_content',
        severity: 'high',
        message: `${node.type} node "${node.data.title}" has no meaningful content`,
        fix: 'Add instructions or logic content',
      })
    }

    // orphan
    if (isOrphan) {
      flags.push({
        code: 'orphan',
        severity: 'high',
        message: `Node "${node.data.title}" is not connected to anything`,
        fix: 'Connect to pipeline or delete',
      })
    }

    // unreachable
    if (isUnreachable) {
      flags.push({
        code: 'unreachable',
        severity: 'medium',
        message: `Node "${node.data.title}" is connected but not reachable from any entry point`,
        fix: 'Add an Input or Trigger node upstream',
      })
    }

    // connector_no_service
    if (node.type === 'connector') {
      const service = 'service' in node.data ? (node.data as { service: string }).service : ''
      if (!service) {
        flags.push({
          code: 'connector_no_service',
          severity: 'medium',
          message: `Connector node "${node.data.title}" has no service selected`,
          fix: 'Select a service in the inspector',
        })
      }
    }

    // webhook_no_endpoint
    if (node.type === 'webhook') {
      const endpoint = 'endpoint' in node.data ? (node.data as { endpoint: string }).endpoint : ''
      if (!endpoint) {
        flags.push({
          code: 'webhook_no_endpoint',
          severity: 'high',
          message: `Webhook node "${node.data.title}" has no endpoint URL`,
          fix: 'Set the endpoint URL in the inspector',
        })
      }
    }

    // trigger_no_schedule
    if (node.type === 'trigger') {
      const td = node.data as { triggerType: string; schedule?: string }
      if (td.triggerType === 'schedule' && !td.schedule) {
        flags.push({
          code: 'trigger_no_schedule',
          severity: 'medium',
          message: `Trigger node "${node.data.title}" type is "schedule" but has no cron expression`,
          fix: 'Add a cron expression in the inspector',
        })
      }
    }

    // locked
    if (node.locked) {
      flags.push({
        code: 'locked',
        severity: 'low',
        message: `Node "${node.data.title}" is locked`,
        fix: 'Unlock to allow editing',
      })
    }

    // Score per node: start 100, deduct per flag
    let nodeScore = 100
    flags.forEach((f) => {
      if (f.severity === 'critical') nodeScore -= 10
      else if (f.severity === 'high')   nodeScore -= 6
      else if (f.severity === 'medium') nodeScore -= 3
      else                              nodeScore -= 1
    })
    nodeScore = Math.max(0, nodeScore)

    nodeIntelligence.set(node.id, { nodeId: node.id, score: nodeScore, flags, isOrphan, isUnreachable })
  })

  // ── Graph-level pattern detection ────────────────────────────────────────
  const patterns: GraphPattern[] = []

  // cycle
  if (hasCycle) {
    patterns.push({
      type: 'cycle',
      severity: 'critical',
      nodeIds: cycleNodeIds,
      message: 'Circular dependency detected — the flow cannot execute',
      fix: 'Remove the edge that creates the loop',
    })
  }

  // no_entry
  const exitNodes = flowNodes.filter((n) => n.type === 'output')
  if (flowNodes.length > 1 && entryNodes.length === 0) {
    patterns.push({
      type: 'no_entry',
      severity: 'critical',
      nodeIds: [],
      message: 'No Input or Trigger node found — flow has no entry point',
      fix: 'Add an Input or Trigger node to start the flow',
    })
  }

  // no_exit
  if (flowNodes.length > 1 && exitNodes.length === 0) {
    patterns.push({
      type: 'no_exit',
      severity: 'critical',
      nodeIds: [],
      message: 'No Output node found — flow has no exit point',
      fix: 'Add an Output node to collect results',
    })
  }

  // orphan_cluster
  const orphanIds = flowNodes.filter((n) => !connectedNodes.has(n.id) && n.type !== 'note').map((n) => n.id)
  if (orphanIds.length >= 2) {
    patterns.push({
      type: 'orphan_cluster',
      severity: 'high',
      nodeIds: orphanIds,
      message: `${orphanIds.length} disconnected nodes form an orphan cluster`,
      fix: 'Connect these nodes to the pipeline or delete them',
    })
  }

  // long_chain
  if (longestPath > 8) {
    patterns.push({
      type: 'long_chain',
      severity: 'low',
      nodeIds: [],
      message: `Flow chain length is ${longestPath} — consider breaking into sub-flows`,
      fix: 'Split long chains into smaller, reusable workflows',
    })
  }

  // agent_chain: 3+ Logic nodes with Logic→Logic edges
  const logicToLogicEdges = edges.filter((e) => {
    const fromNode = flowNodes.find((n) => n.id === e.from)
    const toNode   = flowNodes.find((n) => n.id === e.to)
    return fromNode?.type === 'logic' && toNode?.type === 'logic'
  })
  // agent_chain: 3+ Logic→Logic edges (2 edges = 3 nodes minimum)
  if (logicToLogicEdges.length >= 3) {
    const agentIds = [...new Set(logicToLogicEdges.flatMap((e) => [e.from, e.to]))]
    patterns.push({
      type: 'agent_chain',
      severity: 'medium',
      nodeIds: agentIds,
      message: 'Multi-agent Logic chain detected — consider adding trust boundaries',
      fix: 'Add Reference nodes between Logic nodes to document context handoff',
    })
  }

  // connector_no_auth
  const unauthConnectors = flowNodes.filter((n) => {
    if (n.type !== 'connector') return false
    const authType = 'authType' in n.data ? (n.data as { authType?: string }).authType : undefined
    return !authType || authType === 'none'
  })
  if (unauthConnectors.length > 0) {
    patterns.push({
      type: 'connector_no_auth',
      severity: 'medium',
      nodeIds: unauthConnectors.map((n) => n.id),
      message: `${unauthConnectors.length} Connector node${unauthConnectors.length > 1 ? 's' : ''} have no authentication configured`,
      fix: 'Set authType in the inspector for each Connector node',
    })
  }

  // ── Global score ─────────────────────────────────────────────────────────
  let score = 100

  patterns.forEach((p) => {
    if (p.severity === 'critical') score -= 25
    else if (p.severity === 'high')   score -= 15
    else if (p.severity === 'medium') score -= 8
    else                              score -= 3
  })

  nodeIntelligence.forEach((ni) => {
    ni.flags.forEach((f) => {
      if (f.severity === 'critical') score -= 10
      else if (f.severity === 'high')   score -= 6
      else if (f.severity === 'medium') score -= 3
      else                              score -= 1
    })
  })

  score = Math.max(0, Math.min(100, score))

  const grade: 'A' | 'B' | 'C' | 'D' | 'F' =
    score >= 90 ? 'A' :
    score >= 75 ? 'B' :
    score >= 60 ? 'C' :
    score >= 40 ? 'D' : 'F'

  const automationNodes = flowNodes.filter((n) =>
    n.type === 'trigger' || n.type === 'connector' || n.type === 'webhook' ||
    n.type === 'condition' || n.type === 'loop' || n.type === 'variable'
  ).length

  return {
    score,
    grade,
    nodeIntelligence,
    patterns,
    stats: {
      totalNodes:      flowNodes.length,
      connectedNodes:  connectedNodes.size,
      orphanCount:     orphanIds.length,
      longestPath,
      automationNodes,
      entryPoints:     entryNodes.map((n) => n.id),
      exitPoints:      exitNodes.map((n) => n.id),
    },
  }
}
