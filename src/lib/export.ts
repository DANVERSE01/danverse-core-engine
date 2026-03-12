// ─────────────────────────────────────────────────────────────────────────────
// DANVERSE-SYSTEM — Export Formats  v1.3.1
//
// Three export functions: n8n JSON, OpenAI Tools Schema, MCP Manifest.
// All functions wrap in try/catch and show toast on failure.
//
// Fixes applied:
//   - n8n node IDs are now proper UUIDs (crypto.randomUUID)
//   - n8n node names are deduplicated to prevent import conflicts
//   - connections map uses node names as keys (correct n8n format)
//   - all exports show toast('...', 'error') on failure — no silent errors
//   - OpenAI tools: added required[] and additionalProperties: false
//   - MCP manifest: serverInfo and capabilities blocks validated
// ─────────────────────────────────────────────────────────────────────────────

import type { CanvasNode, CanvasEdge } from '@/types'
import { toast } from '@/components/ui/Toast'

// ── Utilities ─────────────────────────────────────────────────────────────────

function safeUUID(): string {
  if (typeof crypto !== 'undefined' && typeof crypto.randomUUID === 'function') {
    return crypto.randomUUID()
  }
  // Fallback for environments without crypto.randomUUID
  return 'xxxxxxxx-xxxx-4xxx-yxxx-xxxxxxxxxxxx'.replace(/[xy]/g, (c) => {
    const r = (Math.random() * 16) | 0
    return (c === 'x' ? r : (r & 0x3) | 0x8).toString(16)
  })
}

function slugify(name: string): string {
  return name.toLowerCase().replace(/[^a-z0-9]+/g, '_').replace(/^_|_$/g, '') || 'node'
}

function downloadJSON(filename: string, data: unknown): void {
  const content = JSON.stringify(data, null, 2)
  const blob = new Blob([content], { type: 'application/json' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = filename
  a.click()
  // Defer revoke to allow browser to start the download
  setTimeout(() => URL.revokeObjectURL(url), 1000)
}

// ─────────────────────────────────────────────────────────────────────────────
// Build a unique-name map for all nodes.
// Duplicate base names get a numeric suffix: "Prompt", "Prompt 2", "Prompt 3"
// ─────────────────────────────────────────────────────────────────────────────

function buildUniqueNameMap(nodes: CanvasNode[]): Map<string, string> {
  // Count how many times each base name appears
  const baseCounts = new Map<string, number>()
  nodes.forEach((n, i) => {
    const base = ('title' in n.data ? (n.data.title as string) : '') || `Node ${i + 1}`
    baseCounts.set(base, (baseCounts.get(base) ?? 0) + 1)
  })

  // Assign unique names
  const seenIdx = new Map<string, number>()
  const nameMap  = new Map<string, string>()
  nodes.forEach((n, i) => {
    const base = ('title' in n.data ? (n.data.title as string) : '') || `Node ${i + 1}`
    const total = baseCounts.get(base) ?? 1
    if (total === 1) {
      nameMap.set(n.id, base)
    } else {
      const idx = (seenIdx.get(base) ?? 0) + 1
      seenIdx.set(base, idx)
      nameMap.set(n.id, `${base} ${idx}`)
    }
  })
  return nameMap
}

// ─────────────────────────────────────────────────────────────────────────────
// Export 1: n8n Workflow JSON
// ─────────────────────────────────────────────────────────────────────────────

// ─────────────────────────────────────────────────────────────────────────────
// Map DANVERSE node kind → n8n node type string
// ─────────────────────────────────────────────────────────────────────────────

function kindToN8nType(node: CanvasNode): string {
  switch (node.type) {
    case 'trigger': {
      const tt = 'triggerType' in node.data
        ? (node.data as { triggerType: string }).triggerType
        : 'manual'
      return tt === 'schedule' ? 'n8n-nodes-base.cron' : 'n8n-nodes-base.webhook'
    }
    case 'connector': return 'n8n-nodes-base.httpRequest'
    case 'webhook':   return 'n8n-nodes-base.httpRequest'
    case 'prompt':    return '@n8n/n8n-nodes-langchain.openAi'
    case 'logic':     return 'n8n-nodes-base.code'
    case 'input':     return 'n8n-nodes-base.noOp'
    case 'output':    return 'n8n-nodes-base.noOp'
    case 'note':      return 'n8n-nodes-base.stickyNote'
    case 'reference': return 'n8n-nodes-base.noOp'
    case 'image':     return 'n8n-nodes-base.noOp'
    case 'condition': return 'n8n-nodes-base.if'
    case 'loop':      return 'n8n-nodes-base.splitInBatches'
    case 'variable':  return 'n8n-nodes-base.set'
    default:          return 'n8n-nodes-base.noOp'
  }
}

export function exportAsN8nJSON(
  workspaceName: string,
  nodes: CanvasNode[],
  edges: CanvasEdge[]
): void {
  try {
    const flowNodes = nodes.filter((n) => n.type !== 'group')

    // Build deduplicated name map (n8n nodes are referenced by display name)
    const nameMap = buildUniqueNameMap(flowNodes)

    // Build n8n node objects — each gets a fresh UUID as its n8n ID
    const n8nNodes = flowNodes.map((node) => {
      const params: Record<string, unknown> = {}
      if (node.type === 'connector' && 'service' in node.data) {
        params.service   = (node.data as { service: string }).service
        params.operation = 'operation' in node.data
          ? (node.data as { operation: string }).operation
          : ''
        params.url = 'endpoint' in node.data
          ? (node.data as { endpoint?: string }).endpoint ?? ''
          : ''
      }
      if (node.type === 'webhook' && 'endpoint' in node.data) {
        params.url    = (node.data as { endpoint: string }).endpoint
        params.method = 'method' in node.data
          ? (node.data as { method: string }).method
          : 'POST'
        if ('headers' in node.data && node.data.headers) {
          params.headers = node.data.headers
        }
      }
      if (node.type === 'trigger') {
        const td = node.data as { triggerType: string; schedule?: string; webhookPath?: string }
        if (td.triggerType === 'schedule' && td.schedule) params.rule = td.schedule
        if (td.triggerType === 'webhook'  && td.webhookPath) params.path = td.webhookPath
      }
      if (node.type === 'prompt' && 'content' in node.data) {
        params.prompt = node.data.content
      }
      if (node.type === 'logic' && 'content' in node.data) {
        params.jsCode = node.data.content
      }
      if (node.type === 'condition' && 'expression' in node.data) {
        const cd = node.data as { expression: string }
        params.conditions = { string: [{ value1: cd.expression, operation: 'isNotEmpty' }] }
      }
      if (node.type === 'loop' && 'iterateOver' in node.data) {
        const ld = node.data as { iterateOver: string; maxIterations: number }
        params.batchSize = 1
        params.options   = { reset: false }
        if (ld.iterateOver) params.inputFieldName = ld.iterateOver
      }
      if (node.type === 'variable' && 'variableName' in node.data) {
        const vd = node.data as { variableName: string; defaultValue: string }
        params.assignments = { assignments: [{ name: vd.variableName, value: vd.defaultValue, type: 'string' }] }
      }

      return {
        id:          safeUUID(),           // ← valid UUID, not DANVERSE internal ID
        name:        nameMap.get(node.id) ?? node.type,
        type:        kindToN8nType(node),
        typeVersion: 1,
        position:    [Math.round(node.x), Math.round(node.y)] as [number, number],
        parameters:  params,
      }
    })

    // Build n8n connections object
    // Format: { "Source Node Name": { "main": [[{ node, type, index }]] } }
    const connections: Record<string, { main: Array<Array<{ node: string; type: string; index: number }>> }> = {}

    edges.forEach((edge) => {
      const fromName = nameMap.get(edge.from)
      const toName   = nameMap.get(edge.to)
      if (!fromName || !toName) return

      // Determine which output branch index this edge belongs to.
      // n8n IF node: true → main[0], false → main[1]
      // n8n splitInBatches (loop): item/index → main[0], done → main[1]
      const fromNode = flowNodes.find((n) => n.id === edge.from)
      let branchIdx = 0

      if (fromNode?.type === 'condition') {
        branchIdx = edge.fromPort === 'false' ? 1 : 0
      } else if (fromNode?.type === 'loop') {
        branchIdx = edge.fromPort === 'done' ? 1 : 0
      }

      if (!connections[fromName]) {
        connections[fromName] = { main: [] }
      }
      if (!connections[fromName].main[branchIdx]) {
        connections[fromName].main[branchIdx] = []
      }
      connections[fromName].main[branchIdx].push({ node: toName, type: 'main', index: 0 })
    })

    const n8nWorkflow = {
      name:       workspaceName,
      nodes:      n8nNodes,
      connections,
      active:     false,
      settings:   { executionOrder: 'v1' },
      versionId:  safeUUID(),
      meta: {
        danverseExport: 'v1.3',
        exportedAt:     new Date().toISOString(),
        nodeCount:      n8nNodes.length,
      },
    }

    downloadJSON(`${slugify(workspaceName)}.workflow.json`, n8nWorkflow)
    toast(`n8n export ready — ${n8nNodes.length} nodes`, 'success')
  } catch (err) {
    console.error('[danverse] n8n export failed:', err)
    toast('n8n export failed — see console for details.', 'error')
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Export 2: OpenAI Tools Schema
// ─────────────────────────────────────────────────────────────────────────────

export function exportAsOpenAITools(
  workspaceName: string,
  nodes: CanvasNode[],
): void {
  try {
    const toolNodes = nodes.filter((n) =>
      n.type === 'webhook' || n.type === 'connector' || n.type === 'output' ||
      n.type === 'condition' || n.type === 'loop' || n.type === 'variable'
    )

    if (toolNodes.length === 0) {
      toast('No Webhook, Connector, or Output nodes to export as OpenAI tools.', 'warning')
      return
    }

    const tools = toolNodes.map((node) => {
      const title   = 'title' in node.data   ? (node.data.title as string)   : node.type
      const content = 'content' in node.data ? (node.data.content as string) : ''

      // Derive parameter names from {placeholder} tokens in content
      const tokens    = content.match(/\{([^}]+)\}/g) ?? []
      const paramKeys = tokens.map((t) => t.replace(/[{}]/g, '').replace(/\s+/g, '_').toLowerCase())
      const props: Record<string, { type: string; description: string }> = {}
      paramKeys.forEach((k) => {
        props[k] = { type: 'string', description: k.replace(/_/g, ' ') }
      })

      // Add service/endpoint fields
      if (node.type === 'connector' && 'service' in node.data) {
        const svc = (node.data as { service: string }).service
        if (svc) props['service'] = { type: 'string', description: `Target service: ${svc}` }
      }
      if (node.type === 'webhook' && 'endpoint' in node.data) {
        const ep = (node.data as { endpoint: string }).endpoint
        if (ep) props['endpoint'] = { type: 'string', description: ep }
        props['method'] = {
          type: 'string',
          description: 'HTTP method',
        }
      }
      if (node.type === 'condition') {
        props['expression']         = { type: 'string', description: 'Boolean expression to evaluate' }
        props['true_branch_label']  = { type: 'string', description: 'Label for true branch' }
        props['false_branch_label'] = { type: 'string', description: 'Label for false branch' }
      }
      if (node.type === 'loop') {
        props['items']          = { type: 'array',   description: 'Array of items to iterate over' } as { type: string; description: string }
        props['item_variable']  = { type: 'string',  description: 'Variable name for current item' }
        props['max_iterations'] = { type: 'integer', description: 'Maximum number of iterations' } as { type: string; description: string }
      }
      if (node.type === 'variable') {
        const vd = node.data as { variableName?: string }
        props['name']  = { type: 'string', description: vd.variableName ? `Variable: ${vd.variableName}` : 'Variable name' }
        props['value'] = { type: 'string', description: 'Value to set' }
        props['scope'] = { type: 'string', description: 'Variable scope: flow or workspace' }
      }

      const hasProps = Object.keys(props).length > 0

      // Use canonical tool names for new node types
      let toolName = slugify(title) || `tool_${node.id.slice(0, 8)}`
      if (node.type === 'condition') toolName = 'branch_on_condition'
      if (node.type === 'loop')      toolName = 'iterate_over'
      if (node.type === 'variable')  toolName = 'set_variable'

      return {
        type: 'function' as const,
        function: {
          name:        toolName,
          description: content.slice(0, 200) || `Execute ${title}`,
          parameters: {
            type:                 'object' as const,
            properties:           hasProps ? props : { input: { type: 'string', description: 'Input data' } },
            required:             hasProps ? Object.keys(props) : ['input'],
            additionalProperties: false,
          },
        },
      }
    })

    downloadJSON(`${slugify(workspaceName)}.openai-tools.json`, { tools })
    toast(`OpenAI tools export ready — ${tools.length} tools`, 'success')
  } catch (err) {
    console.error('[danverse] OpenAI tools export failed:', err)
    toast('OpenAI tools export failed — see console for details.', 'error')
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Export 3: MCP Manifest
// ─────────────────────────────────────────────────────────────────────────────

export function exportAsMCPManifest(
  workspaceName: string,
  nodes: CanvasNode[],
): void {
  try {
    const MCP_PROTOCOL_VERSION = '2024-11-05'

    const toolNodes = nodes.filter((n) =>
      n.type === 'webhook' || n.type === 'connector' ||
      n.type === 'condition' || n.type === 'loop' || n.type === 'variable'
    )

    if (toolNodes.length === 0) {
      toast('No Webhook or Connector nodes to export as MCP tools.', 'warning')
      return
    }

    const tools = toolNodes.map((node) => {
      const title   = 'title' in node.data   ? (node.data.title as string)   : node.type
      const content = 'content' in node.data ? (node.data.content as string) : ''

      const inputProperties: Record<string, { type: string; description: string }> = {}

      if (node.type === 'webhook') {
        const wd = node.data as { endpoint?: string; method?: string }
        inputProperties['payload'] = {
          type:        'object',
          description: `Request payload for ${wd.method ?? 'POST'} ${wd.endpoint ?? ''}`,
        }
      } else if (node.type === 'connector') {
        const cd = node.data as { service?: string; operation?: string }
        inputProperties['params'] = {
          type:        'object',
          description: `Parameters for ${cd.service ?? ''} ${cd.operation ?? ''} operation`,
        }
      } else if (node.type === 'condition') {
        const cond = node.data as { expression?: string }
        inputProperties['expression'] = { type: 'string', description: cond.expression ? `Condition: ${cond.expression}` : 'Boolean expression' }
        inputProperties['context']    = { type: 'object', description: 'Evaluation context variables' }
      } else if (node.type === 'loop') {
        const ld = node.data as { iterateOver?: string; maxIterations?: number }
        inputProperties['items']          = { type: 'array',   description: ld.iterateOver ? `Items from: ${ld.iterateOver}` : 'Array to iterate' }
        inputProperties['item_variable']  = { type: 'string',  description: 'Current item variable name' }
        inputProperties['max_iterations'] = { type: 'integer', description: `Max iterations: ${ld.maxIterations ?? 100}` }
      } else if (node.type === 'variable') {
        const vd = node.data as { variableName?: string; defaultValue?: string; scope?: string }
        inputProperties['name']  = { type: 'string', description: vd.variableName ? `Variable: ${vd.variableName}` : 'Variable name' }
        inputProperties['value'] = { type: 'string', description: `Value (default: ${vd.defaultValue ?? ''})` }
        inputProperties['scope'] = { type: 'string', description: `Scope: ${vd.scope ?? 'flow'}` }
      }

      // Canonical tool names for new node types
      let toolName = slugify(title) || `tool_${node.id.slice(0, 8)}`
      if (node.type === 'condition') toolName = 'branch_on_condition'
      if (node.type === 'loop')      toolName = 'iterate_over'
      if (node.type === 'variable')  toolName = 'set_variable'

      return {
        name:        toolName,
        description: content.slice(0, 300) || `${title} operation`,
        inputSchema: {
          type:       'object' as const,
          properties: inputProperties,
          required:   [] as string[],
        },
        outputFormat: {
          type:        'object' as const,
          description: 'JSON response from the operation',
        },
      }
    })

    const manifest = {
      protocolVersion: MCP_PROTOCOL_VERSION,
      serverInfo: {
        name:        slugify(workspaceName),
        version:     '1.0.0',
        description: `DANVERSE export: ${workspaceName}`,
      },
      capabilities: {
        tools:     { listChanged: false },
        resources: {},
      },
      tools,
      meta: {
        danverseExport: 'v1.3',
        exportedAt:     new Date().toISOString(),
        totalTools:     tools.length,
      },
    }

    downloadJSON(`${slugify(workspaceName)}.mcp-manifest.json`, manifest)
    toast(`MCP manifest export ready — ${tools.length} tools`, 'success')
  } catch (err) {
    console.error('[danverse] MCP export failed:', err)
    toast('MCP manifest export failed — see console for details.', 'error')
  }
}
