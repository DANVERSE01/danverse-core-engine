import type { NodeDefinition, NodeKind, PortDataType } from '@/types'

// ─────────────────────────────────────────────────────────────────────────────
// Design Tokens
// ─────────────────────────────────────────────────────────────────────────────

export const THEME = {
  bg:           '#060810',
  bgNav:        'rgba(5,7,13,0.97)',
  bgPanel:      'rgba(6,8,14,0.98)',
  bgCard:       'rgba(10,14,26,0.95)',
  bgInput:      'rgba(255,255,255,0.04)',
  bgHover:      'rgba(255,255,255,0.04)',
  border:       'rgba(255,255,255,0.07)',
  borderSub:    'rgba(255,255,255,0.04)',
  borderHover:  'rgba(255,255,255,0.14)',
  text:         '#f0f2f8',
  textSub:      'rgba(240,242,248,0.5)',
  textMuted:    'rgba(240,242,248,0.28)',
  accent:       '#00e5b4',
  accentDim:    'rgba(0,229,180,0.12)',
  accentGlow:   'rgba(0,229,180,0.25)',
  dot:          'rgba(255,255,255,0.055)',
  shadow:       'rgba(0,0,0,0.7)',
  overlay:      'rgba(0,0,0,0.72)',
  canvas:       '#04060e',
  danger:       '#ff4757',
  dangerDim:    'rgba(255,71,87,0.12)',
  success:      '#00e5b4',
  warning:      '#f59e0b',
} as const

// ─────────────────────────────────────────────────────────────────────────────
// Node Definitions
// ─────────────────────────────────────────────────────────────────────────────

export const NODE_DEFINITIONS: Record<NodeKind, NodeDefinition> = {
  prompt: {
    label: 'Prompt',
    description: 'A structured prompt or instruction for AI generation',
    color: '#00e5b4',
    glow: 'rgba(0,229,180,0.2)',
    defaultWidth: 260,
    defaultHeight: 150,
    icon: '✦',
    inputs: [],
    outputs: [{ id: 'text', type: 'text', label: 'Text' }],
  },
  note: {
    label: 'Note',
    description: 'A text note or annotation',
    color: '#a78bfa',
    glow: 'rgba(167,139,250,0.2)',
    defaultWidth: 240,
    defaultHeight: 140,
    icon: '◈',
    inputs: [],
    outputs: [{ id: 'text', type: 'text', label: 'Text' }],
  },
  input: {
    label: 'Input',
    description: 'An entry point for data or variables',
    color: '#60a5fa',
    glow: 'rgba(96,165,250,0.2)',
    defaultWidth: 220,
    defaultHeight: 120,
    icon: '⊳',
    inputs: [],
    outputs: [{ id: 'data', type: 'any', label: 'Data' }],
  },
  output: {
    label: 'Output',
    description: 'A collection point and final output sink',
    color: '#f472b6',
    glow: 'rgba(244,114,182,0.2)',
    defaultWidth: 200,
    defaultHeight: 110,
    icon: '⊲',
    inputs: [{ id: 'data', type: 'any', label: 'Data' }],
    outputs: [],
  },
  logic: {
    label: 'Logic',
    description: 'A transformation, merge, or routing operation',
    color: '#fb923c',
    glow: 'rgba(251,146,60,0.2)',
    defaultWidth: 220,
    defaultHeight: 130,
    icon: '◎',
    inputs: [
      { id: 'a', type: 'any', label: 'A' },
      { id: 'b', type: 'any', label: 'B', optional: true },
    ],
    outputs: [{ id: 'result', type: 'any', label: 'Result' }],
  },
  reference: {
    label: 'Reference',
    description: 'A source reference, link, or citation',
    color: '#34d399',
    glow: 'rgba(52,211,153,0.2)',
    defaultWidth: 240,
    defaultHeight: 130,
    icon: '⬡',
    inputs: [{ id: 'source', type: 'any', label: 'Source', optional: true }],
    outputs: [{ id: 'ref', type: 'any', label: 'Ref' }],
  },
  image: {
    label: 'Image',
    description: 'An image reference or generation target',
    color: '#818cf8',
    glow: 'rgba(129,140,248,0.2)',
    defaultWidth: 240,
    defaultHeight: 170,
    icon: '▣',
    inputs: [{ id: 'prompt', type: 'text', label: 'Prompt', optional: true }],
    outputs: [{ id: 'image', type: 'image', label: 'Image' }],
  },
  group: {
    label: 'Group',
    description: 'A visual grouping container for related nodes',
    color: 'rgba(255,255,255,0.25)',
    glow: 'transparent',
    defaultWidth: 400,
    defaultHeight: 280,
    icon: '▤',
    inputs: [],
    outputs: [],
    isContainer: true,
  },
  // ── v1.3 Automation Nodes ─────────────────────────────────────────────────
  trigger: {
    label: 'Trigger',
    description: 'An automation entry point — manual, scheduled, webhook, or event-driven',
    color: '#F59E0B',
    glow: 'rgba(245,158,11,0.2)',
    defaultWidth: 220,
    defaultHeight: 130,
    icon: '⚡',
    inputs: [],
    outputs: [
      { id: 'signal', type: 'signal', label: 'Signal' },
      { id: 'data',   type: 'any',    label: 'Data', optional: true },
    ],
  },
  connector: {
    label: 'Connector',
    description: 'Connect to an external service from the 100+ service catalog',
    color: '#06B6D4',
    glow: 'rgba(6,182,212,0.2)',
    defaultWidth: 240,
    defaultHeight: 140,
    icon: '⟡',
    inputs: [
      { id: 'in',      type: 'any',    label: 'In',      optional: true },
      { id: 'trigger', type: 'signal', label: 'Trigger', optional: true },
    ],
    outputs: [
      { id: 'response', type: 'any', label: 'Response' },
      { id: 'error',    type: 'any', label: 'Error', optional: true },
    ],
  },
  webhook: {
    label: 'Webhook',
    description: 'Make HTTP requests to any endpoint — GET, POST, PUT, PATCH, DELETE',
    color: '#E879F9',
    glow: 'rgba(232,121,249,0.2)',
    defaultWidth: 240,
    defaultHeight: 140,
    icon: '⬡',
    inputs: [
      { id: 'payload', type: 'any', label: 'Payload', optional: true },
    ],
    outputs: [
      { id: 'response', type: 'any',  label: 'Response' },
      { id: 'status',   type: 'data', label: 'Status', optional: true },
    ],
  },
  // ── v1.4 Logic Nodes ──────────────────────────────────────────────────────
  condition: {
    label: 'Condition',
    description: 'Branch flow based on a boolean expression — true or false path',
    color: '#f43f5e',
    glow: 'rgba(244,63,94,0.2)',
    defaultWidth: 240,
    defaultHeight: 150,
    icon: '⑂',
    inputs: [
      { id: 'in',      type: 'any',    label: 'In' },
      { id: 'trigger', type: 'signal', label: 'Trigger', optional: true },
    ],
    outputs: [
      { id: 'true',  type: 'any', label: 'True' },
      { id: 'false', type: 'any', label: 'False' },
    ],
  },
  loop: {
    label: 'Loop',
    description: 'Iterate over a list — executes body for each item',
    color: '#8b5cf6',
    glow: 'rgba(139,92,246,0.2)',
    defaultWidth: 240,
    defaultHeight: 150,
    icon: '↺',
    inputs: [
      { id: 'items',   type: 'any',    label: 'Items' },
      { id: 'trigger', type: 'signal', label: 'Trigger', optional: true },
    ],
    outputs: [
      { id: 'item',  type: 'any',    label: 'Item' },
      { id: 'done',  type: 'signal', label: 'Done' },
      { id: 'index', type: 'data',   label: 'Index', optional: true },
    ],
  },
  variable: {
    label: 'Variable',
    description: 'Store and retrieve a value across the flow',
    color: '#10b981',
    glow: 'rgba(16,185,129,0.2)',
    defaultWidth: 220,
    defaultHeight: 130,
    icon: '≔',
    inputs:  [{ id: 'set', type: 'any', label: 'Set', optional: true }],
    outputs: [{ id: 'get', type: 'any', label: 'Get' }],
  },
}

// ─────────────────────────────────────────────────────────────────────────────
// Port Colors
// ─────────────────────────────────────────────────────────────────────────────

export const PORT_COLORS: Record<PortDataType, string> = {
  text:   '#00e5b4',
  image:  '#818cf8',
  data:   '#60a5fa',
  signal: '#F59E0B',
  any:    '#64748b',
}

// ─────────────────────────────────────────────────────────────────────────────
// Workspace Palette Colors
// ─────────────────────────────────────────────────────────────────────────────

export const WORKSPACE_COLORS = [
  '#00e5b4',
  '#818cf8',
  '#60a5fa',
  '#f472b6',
  '#fb923c',
  '#34d399',
  '#a78bfa',
  '#f59e0b',
] as const

// ─────────────────────────────────────────────────────────────────────────────
// Canvas Constraints
// ─────────────────────────────────────────────────────────────────────────────

export const CANVAS = {
  minZoom:     0.1,
  maxZoom:     4.0,
  zoomFactor:  0.1,
  dotBaseSize: 24,
  fitPadding:  80,
  autoLayoutColumnGap: 340,
  autoLayoutRowGap:    40,
} as const

// ─────────────────────────────────────────────────────────────────────────────
// Storage
// ─────────────────────────────────────────────────────────────────────────────

export const STORAGE_KEY = 'danverse_v1' as const
