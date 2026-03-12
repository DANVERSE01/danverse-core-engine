import type { Workspace } from '@/types'
import { createNode } from '@/lib/defaults'
import { makeEdgeId, makeWorkspaceId } from '@/lib/id'
import { PORT_COLORS } from '@/lib/constants'

// ─────────────────────────────────────────────────────────────────────────────
// Workspace A — Getting Started
// ─────────────────────────────────────────────────────────────────────────────

export function buildGettingStartedWorkspace(): Workspace {
  const now = new Date().toISOString()
  const id  = makeWorkspaceId()

  const group1 = createNode('group', 30, 20, { kind: 'group', title: '01 — Inputs & Context', content: '', tags: [] })
  group1.width = 420; group1.height = 300

  const n1 = createNode('input', 60, 80, {
    kind: 'input', title: 'System Context',
    content: 'You are a creative director with 20 years of experience across brand, film, and interactive. Respond with clarity, structure, and taste. Never hedge without a reason.',
    tags: ['system', 'context'], variableName: 'system_context',
  })

  const n2 = createNode('note', 60, 240, {
    kind: 'note', title: 'Project Notes',
    content: 'Use this workspace as a template. Replace the system context with your AI model persona. Swap the prompts for your actual task. Connect nodes to define your flow.',
    tags: ['note', 'guide'],
  })

  const group2 = createNode('group', 490, 20, { kind: 'group', title: '02 — Processing', content: '', tags: [] })
  group2.width = 560; group2.height = 300

  const n3 = createNode('prompt', 520, 80, {
    kind: 'prompt', title: 'Primary Prompt',
    content: 'Based on the system context: propose three distinct creative concepts for a premium visual identity. Each concept: one-line name, mood, color direction, typography direction, and one-sentence rationale.',
    tags: ['prompt', 'primary'],
  })

  const n4 = createNode('logic', 800, 80, {
    kind: 'logic', title: 'Concept Filter',
    content: 'Filter concepts for feasibility and distinctiveness. Remove overlap. Rank by creative potential vs execution complexity. Pass only the top two forward.',
    tags: ['logic', 'filter'], operation: 'filter',
  })

  const n5 = createNode('reference', 520, 240, {
    kind: 'reference', title: 'Style References',
    content: 'Linear — system design elegance. Vercel — performance meets minimal. Craft — spatial UI paradigm. Pitch — slide meets product. Arc — personality in product design.',
    tags: ['reference', 'style'], sourceLabel: 'Design system references', url: '',
  })

  const n6 = createNode('image', 800, 240, {
    kind: 'image', title: 'Mood Board',
    content: 'Visual mood: dark surfaces, electric accent highlights, geometric precision, editorial typography. Restrained. Premium. Intentional.',
    tags: ['image', 'mood'], altText: 'Mood board for visual direction',
    sourcePrompt: 'Dark minimal UI mood board. Electric cyan accent. Geometric typography.',
  })

  const group3 = createNode('group', 1110, 20, { kind: 'group', title: '03 — Output', content: '', tags: [] })
  group3.width = 340; group3.height = 300

  const n7 = createNode('output', 1140, 140, {
    kind: 'output', title: 'Creative Brief Output',
    content: 'Compiled creative brief ready for team review and production handoff.',
    tags: ['output', 'brief'], format: 'markdown',
  })

  const nodes = [group1, group2, group3, n1, n2, n3, n4, n5, n6, n7]

  // B-02: toPort '' is valid — portPosition returns the node mid-point for
  // nodes with no declared input ports (prompt, note).
  // B-03: each named port (a, b, data) is targeted by at most one edge.
  const edges = [
    { id: makeEdgeId(), from: n1.id, fromPort: 'data',   to: n3.id, toPort: '',     color: PORT_COLORS.any,   label: 'context'  },
    { id: makeEdgeId(), from: n2.id, fromPort: 'text',   to: n3.id, toPort: '',     color: PORT_COLORS.text,  label: 'notes'    },
    { id: makeEdgeId(), from: n3.id, fromPort: 'text',   to: n4.id, toPort: 'a',    color: PORT_COLORS.text,  label: ''         },
    { id: makeEdgeId(), from: n5.id, fromPort: 'ref',    to: n4.id, toPort: 'b',    color: PORT_COLORS.any,   label: 'refs'     },
    { id: makeEdgeId(), from: n6.id, fromPort: 'image',  to: n4.id, toPort: '',     color: PORT_COLORS.image, label: 'visual'   },
    { id: makeEdgeId(), from: n4.id, fromPort: 'result', to: n7.id, toPort: 'data', color: PORT_COLORS.any,   label: 'filtered' },
  ]

  return {
    id, name: 'Getting Started',
    description: 'A complete walkthrough workspace showing all node types connected in a working AI creative pipeline. Use as your starting template.',
    color: '#00e5b4', createdAt: now, updatedAt: now,
    nodeCount: nodes.length, edgeCount: edges.length,
    nodes, edges,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Workspace B — Brand Identity Pipeline
// ─────────────────────────────────────────────────────────────────────────────

export function buildDemoWorkspace(): Workspace {
  const now = new Date().toISOString()
  const id  = makeWorkspaceId()

  const n1 = createNode('input', 60, 180, {
    kind: 'input', title: 'Brand Brief',
    content: 'Tech startup brand. Bold, minimal, futuristic. Electric blue on deep black. Geometric sans-serif. Communicate: speed, intelligence, trust.\n\nTarget audience: senior architects, product leaders, technical founders.',
    tags: ['brand', 'brief'], variableName: 'brand_brief',
  })

  const n2 = createNode('prompt', 390, 60, {
    kind: 'prompt', title: 'Visual Direction Prompt',
    content: 'Generate a premium brand visual system. Ultra-minimal geometry, electric blue accent on near-black canvas. Typography: bold condensed sans-serif. Convey speed and precision.\n\nInspired by Braun industrial design and Dieter Rams — less, but better.',
    tags: ['visual', 'prompt'],
  })

  const n3 = createNode('note', 390, 290, {
    kind: 'note', title: 'Creative Constraints',
    content: 'No stock photography. Original assets only. Must feel premium, not startup-generic.\n\nAvoid: purple gradients, neon rainbow palettes, generic tech iconography.\n\nReference: Linear, Vercel, Arc Browser aesthetics.',
    tags: ['constraints', 'notes'],
  })

  const n4 = createNode('image', 730, 40, {
    kind: 'image', title: 'Hero Image Brief',
    content: 'Minimal studio shot. Dark marble surface. Product lit with electric blue side light. 8K render quality. Ultra-sharp commercial photography.',
    tags: ['image', 'hero'],
    sourcePrompt: 'Ultra-minimal product shot. Black marble. Electric blue light leak. 8K commercial photography.',
    altText: 'Brand hero image reference',
  })

  const n5 = createNode('logic', 730, 270, {
    kind: 'logic', title: 'Style Compositor',
    content: 'Merge brand brief with visual direction. Apply color grade constraints and geometric design principles.\n\nValidate against brand values: speed, intelligence, trust.\n\nOutput: unified style specification.',
    tags: ['logic', 'merge'], operation: 'merge',
  })

  const n6 = createNode('reference', 1070, 130, {
    kind: 'reference', title: 'Inspiration Board',
    content: 'Apple Mac Pro 2019 — refined industrial geometry.\n\nBang & Olufsen Beosound — acoustic sculpture meets minimal form.\n\nTesla product photography — dark studio, dramatic light.\n\nLinear design system — information density without clutter.',
    tags: ['reference', 'inspiration'], sourceLabel: 'Premium product aesthetics', url: '',
  })

  const n7 = createNode('note', 1070, 360, {
    kind: 'note', title: 'Deliverables Checklist',
    content: 'Export package:\n— SVG logo (primary, mono, reversed, favicon)\n— PNG hero 2x + 3x\n— Typography spec PDF\n— Color palette JSON\n— Brand guidelines PDF\n— Icon set (24px, 48px)',
    tags: ['deliverables', 'checklist'],
  })

  const n8 = createNode('output', 1390, 240, {
    kind: 'output', title: 'Brand Kit Output',
    content: 'Final compiled brand identity package ready for design team handoff and production.',
    tags: ['output', 'final'], format: 'markdown',
  })

  const nodes = [n1, n2, n3, n4, n5, n6, n7, n8]

  // B-03: n8 had three edges all targeting toPort:'data' — only one can be 'data'.
  // Resolved: n5→n8 uses 'data', n6 and n7 use '' (virtual anchor).
  const edges = [
    { id: makeEdgeId(), from: n1.id, fromPort: 'data',   to: n2.id, toPort: '',       color: PORT_COLORS.any,   label: 'brief'       },
    { id: makeEdgeId(), from: n1.id, fromPort: 'data',   to: n3.id, toPort: '',       color: PORT_COLORS.any,   label: ''            },
    { id: makeEdgeId(), from: n2.id, fromPort: 'text',   to: n4.id, toPort: 'prompt', color: PORT_COLORS.text,  label: 'direction'   },
    { id: makeEdgeId(), from: n2.id, fromPort: 'text',   to: n5.id, toPort: 'a',      color: PORT_COLORS.text,  label: ''            },
    { id: makeEdgeId(), from: n3.id, fromPort: 'text',   to: n5.id, toPort: 'b',      color: PORT_COLORS.text,  label: 'constraints' },
    { id: makeEdgeId(), from: n4.id, fromPort: 'image',  to: n6.id, toPort: 'source', color: PORT_COLORS.image, label: ''            },
    { id: makeEdgeId(), from: n5.id, fromPort: 'result', to: n8.id, toPort: 'data',   color: PORT_COLORS.any,   label: 'spec'        },
    { id: makeEdgeId(), from: n6.id, fromPort: 'ref',    to: n8.id, toPort: '',       color: PORT_COLORS.any,   label: ''            },
    { id: makeEdgeId(), from: n7.id, fromPort: 'text',   to: n8.id, toPort: '',       color: PORT_COLORS.text,  label: 'checklist'   },
  ]

  return {
    id, name: 'Brand Identity Pipeline',
    description: 'A structured workflow for developing a premium brand visual identity — from brief through visual direction to final deliverable package.',
    color: '#818cf8', createdAt: now, updatedAt: now,
    nodeCount: nodes.length, edgeCount: edges.length,
    nodes, edges,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Workspace C — Prompt Engineering Lab
// ─────────────────────────────────────────────────────────────────────────────

export function buildPromptLabWorkspace(): Workspace {
  const now = new Date().toISOString()
  const id  = makeWorkspaceId()

  const n1 = createNode('input', 60, 200, {
    kind: 'input', title: 'System Persona',
    content: 'You are a senior product designer with 15 years of experience. You have shipped products used by millions. You speak with authority and specificity. You never hedge without reason. You value taste above trend.',
    tags: ['system', 'persona'], variableName: 'system_persona',
  })

  const n2 = createNode('prompt', 380, 80, {
    kind: 'prompt', title: 'Feature Critique Prompt',
    content: 'Design critique: Review this feature concept for usability, desirability, and feasibility.\n\nStructure exactly as:\n1. Strengths (max 3 bullets)\n2. Weaknesses (max 3 bullets)\n3. Opportunities\n4. Risks\n\nBe direct. Avoid diplomatic softening.',
    tags: ['prompt', 'critique'],
  })

  const n3 = createNode('prompt', 380, 310, {
    kind: 'prompt', title: 'Executive Summary Prompt',
    content: 'Rewrite the critique as a presentation-ready executive summary.\n\nConstraints:\n— Max 120 words\n— Lead with the single most important insight\n— Active voice throughout\n— No jargon\n— End with a clear recommendation',
    tags: ['prompt', 'summary'],
  })

  const n4 = createNode('note', 700, 40, {
    kind: 'note', title: 'Audience Routing Logic',
    content: 'C-Level / Board: use executive summary only\nProduct Team: use full critique\nDesign Review: merge both\n\nAlways lead with the recommendation. Never bury the lede.',
    tags: ['routing', 'audience'],
  })

  const n5 = createNode('logic', 700, 220, {
    kind: 'logic', title: 'Output Router',
    content: 'Route to executive summary if audience is C-level. Route to detailed critique if audience is product team. Merge both for design review sessions.',
    tags: ['logic', 'router'], operation: 'route',
  })

  const n6 = createNode('reference', 700, 390, {
    kind: 'reference', title: 'Prompt Pattern Library',
    content: 'SCQA Framework — Situation, Complication, Question, Answer\nPyramid Principle — conclusion first, evidence second\nSteel Man — argue the strongest version of opposing view\nSocratic Method — expose assumptions through questioning',
    tags: ['reference', 'patterns'], sourceLabel: 'Communication frameworks', url: '',
  })

  const n7 = createNode('output', 1020, 240, {
    kind: 'output', title: 'Final Prompt Package',
    content: 'Production-ready prompt system with system context, task prompts, and routing logic. Ready to deploy.',
    tags: ['output', 'prompt'], format: 'markdown',
  })

  const nodes = [n1, n2, n3, n4, n5, n6, n7]

  // B-03: n5 had three edges targeting ports 'a', 'b', 'a' — fixed so 'a' is unique.
  // n4 (note, no input ports) uses '' anchor. n6→n5 uses '' (n5 has a/b already filled).
  const edges = [
    { id: makeEdgeId(), from: n1.id, fromPort: 'data',   to: n2.id, toPort: '',  color: PORT_COLORS.any,  label: 'persona'  },
    { id: makeEdgeId(), from: n1.id, fromPort: 'data',   to: n3.id, toPort: '',  color: PORT_COLORS.any,  label: ''         },
    { id: makeEdgeId(), from: n4.id, fromPort: 'text',   to: n5.id, toPort: '',  color: PORT_COLORS.text, label: 'routing'  },
    { id: makeEdgeId(), from: n2.id, fromPort: 'text',   to: n5.id, toPort: 'a', color: PORT_COLORS.text, label: 'critique' },
    { id: makeEdgeId(), from: n3.id, fromPort: 'text',   to: n5.id, toPort: 'b', color: PORT_COLORS.text, label: 'summary'  },
    { id: makeEdgeId(), from: n6.id, fromPort: 'ref',    to: n5.id, toPort: '',  color: PORT_COLORS.any,  label: 'patterns' },
    { id: makeEdgeId(), from: n5.id, fromPort: 'result', to: n7.id, toPort: 'data', color: PORT_COLORS.any, label: 'routed' },
  ]

  return {
    id, name: 'Prompt Engineering Lab',
    description: 'Develop, iterate, and refine complex prompts with structured context injection, critique loops, and audience-aware output routing.',
    color: '#fb923c', createdAt: now, updatedAt: now,
    nodeCount: nodes.length, edgeCount: edges.length,
    nodes, edges,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Workspace D — Automation Demo (condition + variable node types)
// ─────────────────────────────────────────────────────────────────────────────

export function buildAutomationDemoWorkspace(): Workspace {
  const now = new Date().toISOString()
  const id  = makeWorkspaceId()

  const n1 = createNode('trigger', 60, 180, {
    kind: 'trigger', title: 'Webhook Trigger',
    content: 'Receives incoming payload from external service.',
    tags: ['trigger', 'webhook'], triggerType: 'webhook', webhookPath: '/api/automation',
  })

  const n2 = createNode('condition', 360, 180, {
    kind: 'condition', title: 'Check Status',
    content: 'Branch on payload status field.',
    tags: ['condition', 'branch'],
    expression: '{{payload.status}} === "approved"',
    trueBranch: 'Approved', falseBranch: 'Rejected',
  })

  const n3 = createNode('connector', 660, 60, {
    kind: 'connector', title: 'Notify Slack',
    content: 'Send approval notification to #ops channel.',
    tags: ['connector', 'slack'],
    service: 'slack', serviceCategory: 'communication',
    operation: 'sendMessage', authType: 'oauth',
  })

  const n4 = createNode('variable', 660, 300, {
    kind: 'variable', title: 'Set Rejection Reason',
    content: 'Store rejection reason for audit log.',
    tags: ['variable'],
    variableName: 'rejection_reason',
    defaultValue: 'Policy violation',
    scope: 'flow' as const,
  })

  const n5 = createNode('output', 960, 180, {
    kind: 'output', title: 'Audit Log Entry',
    content: 'Final structured log entry for compliance records.',
    tags: ['output', 'audit'], format: 'json',
  })

  const nodes = [n1, n2, n3, n4, n5]
  const edges = [
    { id: makeEdgeId(), from: n1.id, fromPort: 'signal', to: n2.id, toPort: '', color: PORT_COLORS.signal, label: 'payload' },
    { id: makeEdgeId(), from: n2.id, fromPort: 'true',   to: n3.id, toPort: '', color: PORT_COLORS.signal, label: 'approved' },
    { id: makeEdgeId(), from: n2.id, fromPort: 'false',  to: n4.id, toPort: '', color: PORT_COLORS.signal, label: 'rejected' },
    { id: makeEdgeId(), from: n3.id, fromPort: 'data',   to: n5.id, toPort: 'data', color: PORT_COLORS.any, label: '' },
    { id: makeEdgeId(), from: n4.id, fromPort: 'data',   to: n5.id, toPort: '',     color: PORT_COLORS.any, label: '' },
  ]

  return {
    id, name: 'Automation Demo',
    description: 'A conditional automation workflow: webhook triggers a condition branch — true path notifies Slack, false path stores a variable. Demonstrates condition and variable node types.',
    color: '#f59e0b', createdAt: now, updatedAt: now,
    nodeCount: nodes.length, edgeCount: edges.length,
    nodes, edges,
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Workspace E — Loop Example (loop node type)
// ─────────────────────────────────────────────────────────────────────────────

export function buildLoopExampleWorkspace(): Workspace {
  const now = new Date().toISOString()
  const id  = makeWorkspaceId()

  const n1 = createNode('trigger', 60, 180, {
    kind: 'trigger', title: 'Schedule Trigger',
    content: 'Runs daily at 09:00 UTC.',
    tags: ['trigger', 'schedule'], triggerType: 'schedule', schedule: '0 9 * * *',
  })

  const n2 = createNode('webhook', 360, 180, {
    kind: 'webhook', title: 'Fetch Item List',
    content: 'Fetches the list of items to process from the API.',
    tags: ['webhook', 'fetch'], endpoint: 'https://api.example.com/items',
    method: 'GET',
  })

  const n3 = createNode('loop', 660, 180, {
    kind: 'loop', title: 'Process Each Item',
    content: 'Iterates over each item in the fetched list.',
    tags: ['loop', 'iterate'],
    iterateOver: 'items', itemVar: 'item', maxIterations: 500,
  })

  const n4 = createNode('prompt', 960, 80, {
    kind: 'prompt', title: 'Summarise Item',
    content: 'Summarise {{item.content}} in one sentence. Be concise and factual.',
    tags: ['prompt', 'summarise'],
  })

  const n5 = createNode('output', 1260, 180, {
    kind: 'output', title: 'Summary Report',
    content: 'Collected summaries for all processed items.',
    tags: ['output', 'report'], format: 'markdown',
  })

  const nodes = [n1, n2, n3, n4, n5]
  const edges = [
    { id: makeEdgeId(), from: n1.id, fromPort: 'signal', to: n2.id,  toPort: '',     color: PORT_COLORS.signal, label: '' },
    { id: makeEdgeId(), from: n2.id, fromPort: 'data',   to: n3.id,  toPort: '',     color: PORT_COLORS.any,    label: 'items' },
    { id: makeEdgeId(), from: n3.id, fromPort: 'item',   to: n4.id,  toPort: '',     color: PORT_COLORS.any,    label: 'item' },
    { id: makeEdgeId(), from: n4.id, fromPort: 'text',   to: n3.id,  toPort: '',     color: PORT_COLORS.text,   label: 'result' },
    { id: makeEdgeId(), from: n3.id, fromPort: 'done',   to: n5.id,  toPort: 'data', color: PORT_COLORS.any,    label: 'all done' },
  ]

  return {
    id, name: 'Loop Example',
    description: 'A scheduled batch processing workflow: fetches a list of items, iterates with a loop node, summarises each with a prompt, collects results into a report. Demonstrates the loop node type.',
    color: '#a78bfa', createdAt: now, updatedAt: now,
    nodeCount: nodes.length, edgeCount: edges.length,
    nodes, edges,
  }
}
