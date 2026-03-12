// ─────────────────────────────────────────────────────────────────────────────
// DANVERSE-SYSTEM — Core Domain Types  v1.3
// ─────────────────────────────────────────────────────────────────────────────

// ── Port & Connection Types ──────────────────────────────────────────────────

export type PortDataType = 'text' | 'image' | 'data' | 'signal' | 'any'

export interface PortDefinition {
  id: string
  label: string
  type: PortDataType
  optional?: boolean
}

export interface NodeDefinition {
  label: string
  color: string
  glow: string
  defaultWidth: number
  defaultHeight: number
  icon: string
  inputs: PortDefinition[]
  outputs: PortDefinition[]
  isContainer?: boolean
  description: string
}

// ── Node Types ───────────────────────────────────────────────────────────────

export type NodeKind =
  | 'prompt'
  | 'note'
  | 'input'
  | 'output'
  | 'logic'
  | 'reference'
  | 'image'
  | 'group'
  | 'trigger'
  | 'connector'
  | 'webhook'
  | 'condition'
  | 'loop'
  | 'variable'

// Discriminated union for node-specific data
export interface PromptNodeData {
  kind: 'prompt'
  title: string
  content: string
  tags: string[]
}

export interface NoteNodeData {
  kind: 'note'
  title: string
  content: string
  tags: string[]
}

export interface InputNodeData {
  kind: 'input'
  title: string
  content: string
  tags: string[]
  variableName?: string
}

export interface OutputNodeData {
  kind: 'output'
  title: string
  content: string
  tags: string[]
  format?: 'text' | 'json' | 'markdown'
}

export interface LogicNodeData {
  kind: 'logic'
  title: string
  content: string
  tags: string[]
  operation?: string
}

export interface ReferenceNodeData {
  kind: 'reference'
  title: string
  content: string
  tags: string[]
  url?: string
  sourceLabel?: string
}

export interface ImageNodeData {
  kind: 'image'
  title: string
  content: string
  tags: string[]
  imageUrl?: string
  altText?: string
  sourcePrompt?: string
}

export interface GroupNodeData {
  kind: 'group'
  title: string
  content: string
  tags: string[]
}

// ── v1.3 New Node Data Types ─────────────────────────────────────────────────

export interface TriggerNodeData {
  kind: 'trigger'
  title: string
  content: string
  tags: string[]
  triggerType: 'manual' | 'schedule' | 'webhook' | 'event'
  schedule?: string        // cron expression for 'schedule' type
  eventName?: string       // event identifier for 'event' type
  webhookPath?: string     // URL path for 'webhook' type
}

export interface ConnectorNodeData {
  kind: 'connector'
  title: string
  content: string
  tags: string[]
  service: string          // selected service ID from ConnectorCatalog
  serviceCategory: string  // category ID
  operation: string        // selected operation
  endpoint?: string        // optional override URL
  authType?: 'oauth' | 'apikey' | 'basic' | 'none'
}

export interface WebhookNodeData {
  kind: 'webhook'
  title: string
  content: string
  tags: string[]
  endpoint: string         // required HTTP endpoint URL
  method: 'GET' | 'POST' | 'PUT' | 'PATCH' | 'DELETE'
  service?: string         // optional service label for display
  headers?: Record<string, string>
  responseMapping?: string // optional JSONPath/jq mapping expression
}

export interface ConditionNodeData {
  kind: 'condition'
  title: string
  content: string
  tags: string[]
  expression: string      // e.g. "{{input}} > 10" or "{{status}} === 'ok'"
  trueBranch?: string     // label for true output
  falseBranch?: string    // label for false output
}

export interface LoopNodeData {
  kind: 'loop'
  title: string
  content: string
  tags: string[]
  iterateOver: string     // variable name or JSONPath expression
  itemVar: string         // loop variable name, e.g. "item"
  maxIterations: number   // safety cap, default 100
}

export interface VariableNodeData {
  kind: 'variable'
  title: string
  content: string
  tags: string[]
  variableName: string    // identifier used in expressions
  defaultValue: string    // initial value as JSON string
  scope: 'flow' | 'workspace'
}

export type NodeData =
  | PromptNodeData
  | NoteNodeData
  | InputNodeData
  | OutputNodeData
  | LogicNodeData
  | ReferenceNodeData
  | ImageNodeData
  | GroupNodeData
  | TriggerNodeData
  | ConnectorNodeData
  | WebhookNodeData
  | ConditionNodeData
  | LoopNodeData
  | VariableNodeData

// ── Canvas Node ──────────────────────────────────────────────────────────────

export interface CanvasNode {
  id: string
  type: NodeKind
  x: number
  y: number
  width?: number
  height?: number
  data: NodeData
  selected?: boolean
  locked?: boolean
  collapsed?: boolean        // collapse to header-only when true
  _animateIn?: boolean       // ephemeral flag for entrance animation
}

// ── Canvas Edge ──────────────────────────────────────────────────────────────

export interface CanvasEdge {
  id: string
  from: string        // source node id
  fromPort: string    // source port id
  to: string          // target node id
  toPort: string      // target port id
  label?: string
  color?: string
}

// ── Workspace ────────────────────────────────────────────────────────────────

export interface WorkspaceMetadata {
  id: string
  name: string
  description: string
  color: string
  createdAt: string
  updatedAt: string
  nodeCount?: number
  edgeCount?: number
}

export interface Workspace extends WorkspaceMetadata {
  nodes: CanvasNode[]
  edges: CanvasEdge[]
}

// ── View State ───────────────────────────────────────────────────────────────

export interface ViewportState {
  pan: { x: number; y: number }
  zoom: number
}

export interface SelectionState {
  nodeIds: Set<string>
}

// ── Inspector State ──────────────────────────────────────────────────────────

export interface InspectorState {
  activeNodeId: string | null
}

// ── Connection Drag State ────────────────────────────────────────────────────

export interface ConnectionDrag {
  fromNodeId: string
  fromPortId: string
  fromIsOutput: boolean
  fromPortType: PortDataType
  startX: number
  startY: number
  currentX: number
  currentY: number
}

// ── UI Preferences ───────────────────────────────────────────────────────────

export interface UIPreferences {
  showMinimap: boolean
  showGrid: boolean
  snapToGrid: boolean
  gridSize: number
}

// ── Import / Export Schema ───────────────────────────────────────────────────

export interface ExportSchema {
  _format: 'danverse-v1'
  exportedAt: string
  workspace: Workspace
}

// ── Compilation ──────────────────────────────────────────────────────────────

export interface CompilationSection {
  nodeId: string
  nodeKind: NodeKind
  title: string
  content: string
  tags: string[]
}

export interface CompilationResult {
  workspaceName: string
  compiledAt: string
  sections: CompilationSection[]
  fullText: string
}

// ── Template ─────────────────────────────────────────────────────────────────

export type TemplateComplexity = 'Starter' | 'Intermediate' | 'Advanced'

export interface WorkspaceTemplate {
  id: string
  name: string
  description: string
  color: string
  icon: string
  complexity: TemplateComplexity
  tags: string[]
  makeWorkspace: () => Pick<Workspace, 'nodes' | 'edges'>
}

// ── Gesture Tracking ─────────────────────────────────────────────────────────

export type GestureType = 'node' | 'pan' | 'select'

export interface NodeGesture {
  type: 'node'
  startMX: number
  startMY: number
  snap: Record<string, { x: number; y: number }>
}

export interface PanGesture {
  type: 'pan'
  startMX: number
  startMY: number
  startPX: number
  startPY: number
}

export interface SelectGesture {
  type: 'select'
  startMX: number
  startMY: number
}

export type ActiveGesture = NodeGesture | PanGesture | SelectGesture

export interface SelectionBox {
  x1: number
  y1: number
  x2: number
  y2: number
}

// ── Context Menu ─────────────────────────────────────────────────────────────

export interface ContextMenuState {
  screenX: number
  screenY: number
  worldX: number
  worldY: number
}

// ── History ──────────────────────────────────────────────────────────────────

export interface HistorySnapshot {
  nodes: CanvasNode[]
  edges: CanvasEdge[]
}
