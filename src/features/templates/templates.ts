import type { WorkspaceTemplate } from '@/types'
import { createNode } from '@/lib/defaults'
import { makeEdgeId } from '@/lib/id'
import { PORT_COLORS } from '@/lib/constants'

// ─────────────────────────────────────────────────────────────────────────────
// Template Registry — 9 templates, all with full node/edge graphs
// Content aligned with prototype TEMPLATES array
// ─────────────────────────────────────────────────────────────────────────────

export const WORKSPACE_TEMPLATES: WorkspaceTemplate[] = [
  // ── 1. Creative Brief → Campaign ──────────────────────────────────────────
  {
    id: 'tmpl_creative_brief',
    name: 'Creative Brief → Campaign',
    description: 'Transform a creative brief into a structured campaign with concept prompts, constraints, and output.',
    color: '#a78bfa',
    icon: '◈',
    complexity: 'Starter',
    tags: ['campaign', 'creative', 'brief'],
    makeWorkspace: () => {
      const n1 = createNode('input', 60, 180, { kind: 'input', title: 'Campaign Brief', content: 'Define objective, target audience, key message, tone of voice, budget range, and deadline.', tags: ['input'] })
      const n2 = createNode('prompt', 360, 80, { kind: 'prompt', title: 'Concept Prompt', content: 'Based on the brief: generate 3 distinct visual concepts with mood, palette, typography direction, and one-line campaign tagline per concept.', tags: ['prompt'] })
      const n3 = createNode('note', 360, 300, { kind: 'note', title: 'Brand Constraints', content: 'Must align with existing brand guidelines. No stock photography. Original assets only. Must feel premium, not generic.', tags: ['constraints'] })
      const n4 = createNode('output', 700, 200, { kind: 'output', title: 'Campaign Concepts', content: '', tags: ['output'], format: 'markdown' })
      return {
        nodes: [n1, n2, n3, n4],
        edges: [
          { id: makeEdgeId(), from: n1.id, fromPort: 'data', to: n2.id, toPort: '', color: PORT_COLORS.any, label: 'brief' },
          { id: makeEdgeId(), from: n2.id, fromPort: 'text', to: n4.id, toPort: 'data', color: PORT_COLORS.text, label: '' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'text', to: n4.id, toPort: '', color: PORT_COLORS.text, label: 'constraints' },
        ],
      }
    },
  },

  // ── 2. Research → Synthesis ───────────────────────────────────────────────
  {
    id: 'tmpl_research_synthesis',
    name: 'Research → Synthesis',
    description: 'Organize research notes, synthesize insights, and compile structured findings into an actionable report.',
    color: '#34d399',
    icon: '⬡',
    complexity: 'Starter',
    tags: ['research', 'synthesis', 'notes'],
    makeWorkspace: () => {
      const n1 = createNode('note', 60, 60, { kind: 'note', title: 'Source A', content: 'Primary research finding. User interviews reveal key friction in onboarding flow — users don\'t understand the value proposition in the first 3 minutes.', tags: ['research'] })
      const n2 = createNode('note', 60, 250, { kind: 'note', title: 'Source B', content: 'Competitor analysis: 3 main players all have weak mobile experience. Opportunity for differentiation through mobile-first onboarding design.', tags: ['research'] })
      const n3 = createNode('note', 60, 440, { kind: 'note', title: 'Source C', content: 'Industry report: 67% of users prefer self-serve onboarding with contextual guidance over guided tours. Progressive disclosure wins.', tags: ['research'] })
      const n4 = createNode('logic', 380, 250, { kind: 'logic', title: 'Synthesis Engine', content: 'Identify common themes across all sources. Extract actionable insights. Prioritize by impact and feasibility. Remove redundancy.', tags: ['synthesis'], operation: 'merge' })
      const n5 = createNode('output', 700, 290, { kind: 'output', title: 'Insight Report', content: '', tags: ['output'], format: 'markdown' })
      return {
        nodes: [n1, n2, n3, n4, n5],
        edges: [
          { id: makeEdgeId(), from: n1.id, fromPort: 'text', to: n4.id, toPort: 'a', color: PORT_COLORS.text, label: '' },
          { id: makeEdgeId(), from: n2.id, fromPort: 'text', to: n4.id, toPort: 'b', color: PORT_COLORS.text, label: '' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'text', to: n4.id, toPort: '', color: PORT_COLORS.text, label: '' },
          { id: makeEdgeId(), from: n4.id, fromPort: 'result', to: n5.id, toPort: 'data', color: PORT_COLORS.any, label: 'insights' },
        ],
      }
    },
  },

  // ── 3. Prompt Engineering Lab ─────────────────────────────────────────────
  {
    id: 'tmpl_prompt_lab',
    name: 'Prompt Engineering Lab',
    description: 'Develop, iterate, and refine complex prompts with structured input/output testing and context injection.',
    color: '#fb923c',
    icon: '◎',
    complexity: 'Intermediate',
    tags: ['prompts', 'ai', 'iteration'],
    makeWorkspace: () => {
      const n1 = createNode('input', 60, 180, { kind: 'input', title: 'System Context', content: 'You are a senior product designer with 15 years of experience. Respond with clarity, structure, and actionable specificity. Never hedge without reason.', tags: ['system', 'context'] })
      const n2 = createNode('prompt', 360, 80, { kind: 'prompt', title: 'Primary Prompt', content: 'Design critique: Review this feature concept for usability, desirability, and feasibility. Structure as: Strengths → Weaknesses → Opportunities → Risks. Be direct.', tags: ['prompt'] })
      const n3 = createNode('prompt', 360, 290, { kind: 'prompt', title: 'Refinement Prompt', content: 'Rewrite the critique as a presentation-ready executive summary. Max 150 words. Lead with the single most important insight. Use active voice.', tags: ['prompt', 'refine'] })
      const n4 = createNode('logic', 700, 180, { kind: 'logic', title: 'Output Router', content: 'Route to exec summary if audience is C-level. Route to detailed critique if audience is product team. Merge both for design review.', tags: ['logic', 'router'] })
      const n5 = createNode('output', 1000, 210, { kind: 'output', title: 'Final Prompt', content: '', tags: ['output'], format: 'markdown' })
      return {
        nodes: [n1, n2, n3, n4, n5],
        edges: [
          { id: makeEdgeId(), from: n1.id, fromPort: 'data', to: n2.id, toPort: '', color: PORT_COLORS.any, label: 'context' },
          { id: makeEdgeId(), from: n2.id, fromPort: 'text', to: n3.id, toPort: '', color: PORT_COLORS.text, label: 'draft' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'text', to: n4.id, toPort: 'a', color: PORT_COLORS.text, label: '' },
          { id: makeEdgeId(), from: n4.id, fromPort: 'result', to: n5.id, toPort: 'data', color: PORT_COLORS.any, label: '' },
        ],
      }
    },
  },

  // ── 4. Visual System Architecture ─────────────────────────────────────────
  {
    id: 'tmpl_design_system',
    name: 'Visual System Architecture',
    description: 'Map out a design system with tokens, components, references, and documentation nodes.',
    color: '#818cf8',
    icon: '▣',
    complexity: 'Advanced',
    tags: ['design system', 'visual', 'architecture'],
    makeWorkspace: () => {
      const n1 = createNode('input', 60, 200, { kind: 'input', title: 'Design Principles', content: 'Clarity. Consistency. Accessibility. Scalability. Every decision must serve these four in that order.', tags: ['principles'] })
      const n2 = createNode('note', 360, 60, { kind: 'note', title: 'Color System', content: 'Primary: #00E5B4\nSecondary: #818CF8\nNeutral: 50–950 scale\nSemantic: success (#00E5B4), warning (#F59E0B), danger (#FF4757), info (#60A5FA)\nCanvas: #04060E', tags: ['tokens', 'color'] })
      const n3 = createNode('note', 360, 260, { kind: 'note', title: 'Typography Scale', content: 'Display: 48/56px 700\nHeading: 24–36px 600\nBody: 14–16px 400\nCaption: 11–12px 500\nMono: DM Mono — for code, IDs, timestamps\nFont: Outfit', tags: ['tokens', 'type'] })
      const n4 = createNode('image', 720, 60, { kind: 'image', title: 'Component Reference', content: 'Generate component library overview: buttons, inputs, cards, modals, navigation. Dark theme. Electric blue accent. High contrast, accessible.', tags: ['components', 'reference'], sourcePrompt: 'Design system component library. Dark theme. Electric blue accent.' })
      const n5 = createNode('reference', 720, 280, { kind: 'reference', title: 'Inspiration Board', content: 'Reference: Linear — information density. Vercel — minimal with power. Craft — spatial UI. Pitch — presentation meets product.', tags: ['reference', 'inspiration'] })
      const n6 = createNode('output', 1050, 190, { kind: 'output', title: 'System Docs', content: '', tags: ['output', 'docs'], format: 'markdown' })
      return {
        nodes: [n1, n2, n3, n4, n5, n6],
        edges: [
          { id: makeEdgeId(), from: n1.id, fromPort: 'data', to: n2.id, toPort: '', color: PORT_COLORS.any, label: '' },
          { id: makeEdgeId(), from: n1.id, fromPort: 'data', to: n3.id, toPort: '', color: PORT_COLORS.any, label: '' },
          { id: makeEdgeId(), from: n2.id, fromPort: 'text', to: n6.id, toPort: 'data', color: PORT_COLORS.text, label: 'colors' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'text', to: n6.id, toPort: '', color: PORT_COLORS.text, label: 'type' },
          { id: makeEdgeId(), from: n4.id, fromPort: 'image', to: n6.id, toPort: '', color: PORT_COLORS.image, label: '' },
          { id: makeEdgeId(), from: n5.id, fromPort: 'ref', to: n6.id, toPort: '', color: PORT_COLORS.any, label: 'refs' },
        ],
      }
    },
  },

  // ── 5. Cinematic Storyboard ────────────────────────────────────────────────
  {
    id: 'tmpl_cinematic',
    name: 'Cinematic Storyboard',
    description: 'Generate a full cinematic sequence from a single text prompt — styled, sequenced, and motion-ready.',
    color: '#00e5b4',
    icon: '✦',
    complexity: 'Intermediate',
    tags: ['film', 'cinematic', 'storyboard'],
    makeWorkspace: () => {
      const n1 = createNode('prompt', 60, 100, { kind: 'prompt', title: 'Opening Scene', content: 'Establish the scene: A rain-soaked Tokyo alley at midnight. Neon signs reflect in puddles. A lone figure stands beneath a paper umbrella.', tags: ['scene'] })
      const n2 = createNode('image', 390, 70, { kind: 'image', title: 'Scene Still', content: 'Cinematic still from opening scene. Teal-orange grade. 2.39:1 aspect ratio. Film grain overlay.', tags: ['image', 'still'], sourcePrompt: 'Rain-soaked Tokyo alley, midnight, neon reflections, lone figure, paper umbrella. Cinematic.' })
      const n3 = createNode('prompt', 700, 160, { kind: 'prompt', title: 'Motion Direction', content: 'Slowly push in on the figure. Shallow depth of field. Cinematic teal-orange grade. The umbrella slowly rotates. Rain intensifies.', tags: ['motion'] })
      const n4 = createNode('output', 1030, 120, { kind: 'output', title: 'Storyboard Export', content: '', tags: ['output'], format: 'markdown' })
      return {
        nodes: [n1, n2, n3, n4],
        edges: [
          { id: makeEdgeId(), from: n1.id, fromPort: 'text', to: n2.id, toPort: 'prompt', color: PORT_COLORS.text, label: '' },
          { id: makeEdgeId(), from: n2.id, fromPort: 'image', to: n3.id, toPort: '', color: PORT_COLORS.image, label: '' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'text', to: n4.id, toPort: 'data', color: PORT_COLORS.text, label: 'motion' },
        ],
      }
    },
  },

  // ── 6. Product Hero Shot ──────────────────────────────────────────────────
  {
    id: 'tmpl_product_hero',
    name: 'Product Hero Shot',
    description: 'From concept to polished product photography — lighting, style, and output in one structured flow.',
    color: '#60a5fa',
    icon: '▣',
    complexity: 'Starter',
    tags: ['product', 'photography', 'commercial'],
    makeWorkspace: () => {
      const n1 = createNode('prompt', 60, 120, { kind: 'prompt', title: 'Product Brief', content: 'Minimal studio shot of a sleek glass perfume bottle on black marble. Dramatic side lighting. White smoke wisps. Ultra-sharp, 8K commercial photography.', tags: ['brief'] })
      const n2 = createNode('image', 390, 80, { kind: 'image', title: 'Hero Shot', content: 'Primary hero image. Clean, commercial. Ready for digital and print.', tags: ['image', 'hero'], sourcePrompt: 'Glass perfume bottle, black marble, dramatic side lighting, white smoke, 8K commercial photography' })
      const n3 = createNode('note', 390, 290, { kind: 'note', title: 'Shot Variants', content: 'Produce: front, 3/4, top-down, and lifestyle placement. Same lighting setup, different angles and crop ratios.', tags: ['variants'] })
      const n4 = createNode('output', 720, 190, { kind: 'output', title: 'Photography Package', content: '', tags: ['output'], format: 'markdown' })
      return {
        nodes: [n1, n2, n3, n4],
        edges: [
          { id: makeEdgeId(), from: n1.id, fromPort: 'text', to: n2.id, toPort: 'prompt', color: PORT_COLORS.text, label: '' },
          { id: makeEdgeId(), from: n2.id, fromPort: 'image', to: n4.id, toPort: 'data', color: PORT_COLORS.image, label: 'hero' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'text', to: n4.id, toPort: '', color: PORT_COLORS.text, label: 'variants' },
        ],
      }
    },
  },

  // ── 7. Social Reel Generator ──────────────────────────────────────────────
  {
    id: 'tmpl_social_reel',
    name: 'Social Reel Generator',
    description: 'Auto-generate scroll-stopping vertical content from a single brand brief — structured for speed.',
    color: '#f472b6',
    icon: '⊳',
    complexity: 'Intermediate',
    tags: ['social', 'content', 'brand'],
    makeWorkspace: () => {
      const n1 = createNode('input', 60, 180, { kind: 'input', title: 'Brand Input', content: 'Luxury skincare brand. Soft morning light. Dewy skin. Pastel pink tones. Target: Gen Z women 18-24. Aspirational but attainable.', tags: ['brand', 'brief'] })
      const n2 = createNode('prompt', 360, 60, { kind: 'prompt', title: 'Hero Frame', content: 'Hero frame: close-up of product against soft pastel gradient. Morning light. Minimal text. Optimized for 9:16 vertical.', tags: ['frame', 'hero'] })
      const n3 = createNode('prompt', 360, 280, { kind: 'prompt', title: 'Lifestyle Frame', content: 'Lifestyle context: the product in use. Natural lighting. Authentic, unposed. Aspirational but real. No studio feel.', tags: ['frame', 'lifestyle'] })
      const n4 = createNode('output', 700, 170, { kind: 'output', title: 'Reel Package', content: '', tags: ['output'], format: 'markdown' })
      return {
        nodes: [n1, n2, n3, n4],
        edges: [
          { id: makeEdgeId(), from: n1.id, fromPort: 'data', to: n2.id, toPort: '', color: PORT_COLORS.any, label: 'brief' },
          { id: makeEdgeId(), from: n1.id, fromPort: 'data', to: n3.id, toPort: '', color: PORT_COLORS.any, label: '' },
          { id: makeEdgeId(), from: n2.id, fromPort: 'text', to: n4.id, toPort: 'data', color: PORT_COLORS.text, label: 'hero' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'text', to: n4.id, toPort: '', color: PORT_COLORS.text, label: 'lifestyle' },
        ],
      }
    },
  },

  // ── 8. Fashion Editorial ──────────────────────────────────────────────────
  {
    id: 'tmpl_fashion_editorial',
    name: 'Fashion Editorial',
    description: 'Art-direct a full fashion editorial — concept, shots, mood, and motion direction in one board.',
    color: '#ec4899',
    icon: '◈',
    complexity: 'Advanced',
    tags: ['fashion', 'editorial', 'art direction'],
    makeWorkspace: () => {
      const n1 = createNode('input', 60, 200, { kind: 'input', title: 'Editorial Brief', content: 'SS25 editorial. Brutalist concrete setting. Model in oversized ivory trench. Long shadows. Film grain. Inspired by Demna at Balenciaga.', tags: ['brief'] })
      const n2 = createNode('image', 380, 60, { kind: 'image', title: 'Primary Shot', content: 'Lead image. Stark contrast. The trench dominates. Face partially obscured. Editorial, not commercial.', tags: ['image', 'primary'], sourcePrompt: 'SS25 fashion editorial. Brutalist concrete. Oversized ivory trench. Long shadows. Film grain. Balenciaga aesthetic.' })
      const n3 = createNode('prompt', 380, 280, { kind: 'prompt', title: 'Motion Direction', content: 'Slow motion runway walk. The trench billows. Camera tracks laterally. Desaturated palette. Single spotlight from above. No music, just ambient sound.', tags: ['motion'] })
      const n4 = createNode('reference', 720, 160, { kind: 'reference', title: 'Mood References', content: 'Demna Gvasalia at Balenciaga SS23. Rick Owens AW22. Helmut Lang archive. Craig McDean photography. Bleak minimalism, elevated.', tags: ['reference', 'mood'] })
      const n5 = createNode('output', 1050, 200, { kind: 'output', title: 'Editorial Package', content: '', tags: ['output'], format: 'markdown' })
      return {
        nodes: [n1, n2, n3, n4, n5],
        edges: [
          { id: makeEdgeId(), from: n1.id, fromPort: 'data', to: n2.id, toPort: 'prompt', color: PORT_COLORS.any, label: 'brief' },
          { id: makeEdgeId(), from: n1.id, fromPort: 'data', to: n3.id, toPort: '', color: PORT_COLORS.any, label: '' },
          { id: makeEdgeId(), from: n2.id, fromPort: 'image', to: n5.id, toPort: 'data', color: PORT_COLORS.image, label: 'primary' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'text', to: n5.id, toPort: '', color: PORT_COLORS.text, label: 'motion' },
          { id: makeEdgeId(), from: n4.id, fromPort: 'ref', to: n5.id, toPort: '', color: PORT_COLORS.any, label: 'refs' },
        ],
      }
    },
  },

  // ── 9. Architectural Visualization ───────────────────────────────────────
  {
    id: 'tmpl_arch_viz',
    name: 'Architectural Visualization',
    description: 'Transform architectural briefs into photorealistic renders with mood, material, and lighting exploration.',
    color: '#34d399',
    icon: '⬡',
    complexity: 'Intermediate',
    tags: ['architecture', 'visualization', 'render'],
    makeWorkspace: () => {
      const n1 = createNode('prompt', 60, 110, { kind: 'prompt', title: 'Architecture Brief', content: 'Modern minimalist villa. Concrete and glass. Infinity pool overlooking the Mediterranean. Golden hour. Zaha Hadid influence. Interior visible through floor-to-ceiling glass.', tags: ['brief'] })
      const n2 = createNode('image', 390, 80, { kind: 'image', title: 'Exterior Render', content: 'Exterior elevation. Golden hour. Dramatic shadows. Pool reflects sky. Ultra-realistic architectural visualization, 8K.', tags: ['image', 'exterior'], sourcePrompt: 'Modern minimalist villa, concrete and glass, infinity pool, Mediterranean, golden hour, Zaha Hadid, 8K arch viz.' })
      const n3 = createNode('note', 390, 300, { kind: 'note', title: 'Material Palette', content: 'Exposed concrete — rough, warm grey\nStructural glass — low-iron, clarity\nTeak wood accents — warm contrast\nBlack powder-coated steel frames\nHoned white Carrara marble interior floors', tags: ['materials', 'palette'] })
      const n4 = createNode('output', 730, 200, { kind: 'output', title: 'Visualization Package', content: '', tags: ['output'], format: 'markdown' })
      return {
        nodes: [n1, n2, n3, n4],
        edges: [
          { id: makeEdgeId(), from: n1.id, fromPort: 'text', to: n2.id, toPort: 'prompt', color: PORT_COLORS.text, label: '' },
          { id: makeEdgeId(), from: n2.id, fromPort: 'image', to: n4.id, toPort: 'data', color: PORT_COLORS.image, label: 'exterior' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'text', to: n4.id, toPort: '', color: PORT_COLORS.text, label: 'materials' },
        ],
      }
    },
  },
]

// ─────────────────────────────────────────────────────────────────────────────
// v1.3 Automation Templates (6 new)
// ─────────────────────────────────────────────────────────────────────────────

export const AUTOMATION_TEMPLATES: WorkspaceTemplate[] = [
  // 1. Email Triage & Auto-Reply
  {
    id: 'auto_email_triage',
    name: 'Email Triage & Auto-Reply',
    description: 'Automatically classify incoming emails, generate smart replies, and route to the right Slack channel.',
    color: '#60A5FA',
    icon: '📧',
    complexity: 'Intermediate',
    tags: ['automation', 'email', 'slack', 'n8n'],
    makeWorkspace: () => {
      const n1 = createNode('trigger', 60, 180, { kind: 'trigger', title: 'Email Received', content: 'Trigger on new email via webhook. Parses sender, subject, and body from payload.', tags: ['trigger', 'webhook'], triggerType: 'webhook', webhookPath: '/webhooks/email' })
      const n2 = createNode('logic', 360, 80, { kind: 'logic', title: 'Classify Email', content: 'Classify email intent: support / sales / spam / newsletter. Extract key entities: sender name, urgency, product mentioned.', tags: ['logic', 'classify'], operation: 'transform' })
      const n3 = createNode('prompt', 360, 300, { kind: 'prompt', title: 'Generate Reply', content: 'Based on the email classification and extracted entities, draft a professional auto-reply. Keep under 100 words. Match the sender\'s tone.', tags: ['prompt'] })
      const n4 = createNode('logic', 700, 180, { kind: 'logic', title: 'Route Decision', content: 'If classification=support → route to #support channel. If sales → route to #sales. Log all to #email-log.', tags: ['logic', 'route'], operation: 'route' })
      const n5 = createNode('connector', 1000, 100, { kind: 'connector', title: 'Send to Slack', content: 'Post email summary and auto-reply draft to appropriate Slack channel.', tags: ['connector', 'slack'], service: 'slack', serviceCategory: 'communication', operation: 'send_message', authType: 'oauth' })
      const n6 = createNode('output', 1000, 280, { kind: 'output', title: 'Triage Log', content: '', tags: ['output'], format: 'json' })
      return {
        nodes: [n1, n2, n3, n4, n5, n6],
        edges: [
          { id: makeEdgeId(), from: n1.id, fromPort: 'signal', to: n2.id, toPort: 'trigger', color: PORT_COLORS.signal, label: 'trigger' },
          { id: makeEdgeId(), from: n1.id, fromPort: 'data',   to: n3.id, toPort: '',        color: PORT_COLORS.any,    label: 'email' },
          { id: makeEdgeId(), from: n2.id, fromPort: 'result', to: n4.id, toPort: 'a',       color: PORT_COLORS.any,    label: 'class' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'text',   to: n4.id, toPort: 'b',       color: PORT_COLORS.text,   label: 'reply' },
          { id: makeEdgeId(), from: n4.id, fromPort: 'result', to: n5.id, toPort: 'in',      color: PORT_COLORS.any,    label: '' },
          { id: makeEdgeId(), from: n4.id, fromPort: 'result', to: n6.id, toPort: 'data',    color: PORT_COLORS.any,    label: 'log' },
        ],
      }
    },
  },

  // 2. Slack AI Assistant Bot
  {
    id: 'auto_slack_bot',
    name: 'Slack AI Assistant Bot',
    description: 'Event-triggered Slack bot that answers questions, creates Linear tickets, and posts AI-generated responses.',
    color: '#4A154B',
    icon: '🤖',
    complexity: 'Advanced',
    tags: ['automation', 'slack', 'ai', 'linear', 'n8n', 'MCP'],
    makeWorkspace: () => {
      const n1 = createNode('trigger', 60, 200, { kind: 'trigger', title: 'Slack Message', content: 'Trigger on @bot mention or direct message event from Slack Events API.', tags: ['trigger', 'event'], triggerType: 'event', eventName: 'message.mention' })
      const n2 = createNode('reference', 360, 60, { kind: 'reference', title: 'Bot Context', content: 'Bot persona: Danverse Assistant. Knows the team\'s workflow, current sprint, and open tickets. Tone: helpful, concise, technical.', tags: ['reference', 'context'] })
      const n3 = createNode('logic', 360, 280, { kind: 'logic', title: 'Intent Detect', content: 'Detect user intent: create_ticket / answer_question / summarize / status_check / other. Extract entities.', tags: ['logic', 'intent'], operation: 'route' })
      const n4 = createNode('prompt', 700, 100, { kind: 'prompt', title: 'AI Response', content: 'Using the bot context and detected intent, generate a helpful Slack-formatted response. Use markdown. Max 3 bullet points if listing.', tags: ['prompt'] })
      const n5 = createNode('connector', 700, 300, { kind: 'connector', title: 'Create Linear Ticket', content: 'If intent=create_ticket: extract title, description, priority from message and create Linear issue.', tags: ['connector', 'linear'], service: 'linear', serviceCategory: 'pm', operation: 'create_issue', authType: 'apikey' })
      const n6 = createNode('connector', 1020, 200, { kind: 'connector', title: 'Reply in Slack', content: 'Post the AI response as a threaded reply to the original Slack message.', tags: ['connector', 'slack'], service: 'slack', serviceCategory: 'communication', operation: 'send_message', authType: 'oauth' })
      const n7 = createNode('output', 1020, 360, { kind: 'output', title: 'Bot Log', content: '', tags: ['output'], format: 'json' })
      return {
        nodes: [n1, n2, n3, n4, n5, n6, n7],
        edges: [
          { id: makeEdgeId(), from: n1.id, fromPort: 'signal', to: n3.id, toPort: 'trigger', color: PORT_COLORS.signal, label: '' },
          { id: makeEdgeId(), from: n2.id, fromPort: 'ref',    to: n4.id, toPort: '',        color: PORT_COLORS.any,    label: 'context' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'result', to: n4.id, toPort: '',        color: PORT_COLORS.any,    label: 'intent' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'result', to: n5.id, toPort: 'in',      color: PORT_COLORS.any,    label: 'ticket?' },
          { id: makeEdgeId(), from: n4.id, fromPort: 'text',   to: n6.id, toPort: 'in',      color: PORT_COLORS.text,   label: '' },
          { id: makeEdgeId(), from: n6.id, fromPort: 'response', to: n7.id, toPort: 'data',  color: PORT_COLORS.any,    label: '' },
        ],
      }
    },
  },

  // 3. WhatsApp AI Agent
  {
    id: 'auto_whatsapp_agent',
    name: 'WhatsApp AI Agent',
    description: 'Fully automated WhatsApp agent — fetches conversation history, processes with AI, and sends smart replies.',
    color: '#25D366',
    icon: '📲',
    complexity: 'Advanced',
    tags: ['automation', 'whatsapp', 'ai', 'MCP', 'n8n'],
    makeWorkspace: () => {
      const n1 = createNode('trigger', 60, 180, { kind: 'trigger', title: 'WhatsApp Message', content: 'Receives incoming WhatsApp message via MCP webhook bridge.', tags: ['trigger', 'webhook'], triggerType: 'webhook', webhookPath: '/webhooks/whatsapp' })
      const n2 = createNode('webhook', 360, 60, { kind: 'webhook', title: 'Fetch Chat History', content: 'Retrieve last 10 messages from conversation for context window.', tags: ['webhook'], endpoint: 'https://whatsapp-mcp.example.com/history', method: 'GET', service: 'WhatsApp MCP' })
      const n3 = createNode('prompt', 360, 280, { kind: 'prompt', title: 'AI Agent Prompt', content: 'You are a helpful WhatsApp assistant. Using the conversation history and latest message, generate a natural, concise reply. Keep under 160 characters for SMS compatibility.', tags: ['prompt'] })
      const n4 = createNode('logic', 700, 180, { kind: 'logic', title: 'Format & Validate', content: 'Validate reply length and format. Escape special WhatsApp markdown characters. Add appropriate emoji if tone is casual.', tags: ['logic'], operation: 'validate' })
      const n5 = createNode('webhook', 1000, 100, { kind: 'webhook', title: 'Send Reply', content: 'POST formatted reply to WhatsApp MCP send endpoint.', tags: ['webhook'], endpoint: 'https://whatsapp-mcp.example.com/send', method: 'POST', service: 'WhatsApp MCP' })
      const n6 = createNode('output', 1000, 280, { kind: 'output', title: 'Conversation Log', content: '', tags: ['output'], format: 'json' })
      return {
        nodes: [n1, n2, n3, n4, n5, n6],
        edges: [
          { id: makeEdgeId(), from: n1.id, fromPort: 'signal', to: n2.id, toPort: 'payload', color: PORT_COLORS.signal, label: '' },
          { id: makeEdgeId(), from: n1.id, fromPort: 'data',   to: n3.id, toPort: '',        color: PORT_COLORS.any,    label: 'msg' },
          { id: makeEdgeId(), from: n2.id, fromPort: 'response', to: n3.id, toPort: '',      color: PORT_COLORS.any,    label: 'history' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'text',   to: n4.id, toPort: 'a',       color: PORT_COLORS.text,   label: '' },
          { id: makeEdgeId(), from: n4.id, fromPort: 'result', to: n5.id, toPort: 'payload', color: PORT_COLORS.any,    label: '' },
          { id: makeEdgeId(), from: n5.id, fromPort: 'response', to: n6.id, toPort: 'data',  color: PORT_COLORS.any,    label: '' },
        ],
      }
    },
  },

  // 4. Data ETL + AI Enrichment
  {
    id: 'auto_data_pipeline',
    name: 'Data ETL + AI Enrichment',
    description: 'Scheduled pipeline: pull from Airtable, enrich rows with AI, and push enriched data to Supabase.',
    color: '#FB923C',
    icon: '⚙️',
    complexity: 'Advanced',
    tags: ['automation', 'data', 'etl', 'airtable', 'supabase', 'n8n'],
    makeWorkspace: () => {
      const n1 = createNode('trigger', 60, 200, { kind: 'trigger', title: 'Daily Schedule', content: 'Run pipeline every day at 6:00 AM UTC to process new records.', tags: ['trigger', 'cron'], triggerType: 'schedule', schedule: '0 6 * * *' })
      const n2 = createNode('connector', 360, 80, { kind: 'connector', title: 'Fetch Airtable', content: 'Pull all records from the Leads table where Status = "new" and CreatedAt > yesterday.', tags: ['connector', 'airtable'], service: 'airtable', serviceCategory: 'data', operation: 'list_records', authType: 'apikey' })
      const n3 = createNode('logic', 360, 300, { kind: 'logic', title: 'Filter & Batch', content: 'Filter records missing email or company. Deduplicate. Batch into groups of 10 for AI processing.', tags: ['logic'], operation: 'filter' })
      const n4 = createNode('prompt', 700, 180, { kind: 'prompt', title: 'AI Enrichment', content: 'For each lead record: infer company size, industry vertical, and ICP fit score (0-10). Return as JSON. Be concise and structured.', tags: ['prompt'] })
      const n5 = createNode('logic', 700, 360, { kind: 'logic', title: 'Merge & Score', content: 'Merge AI enrichment with original record data. Calculate final lead score. Flag high-value (score > 7) for sales team.', tags: ['logic'], operation: 'merge' })
      const n6 = createNode('connector', 1020, 180, { kind: 'connector', title: 'Push to Supabase', content: 'Upsert enriched lead records into the supabase leads_enriched table. Update status to "enriched".', tags: ['connector', 'supabase'], service: 'supabase', serviceCategory: 'data', operation: 'upsert', authType: 'apikey' })
      const n7 = createNode('output', 1020, 360, { kind: 'output', title: 'Pipeline Report', content: '', tags: ['output'], format: 'json' })
      return {
        nodes: [n1, n2, n3, n4, n5, n6, n7],
        edges: [
          { id: makeEdgeId(), from: n1.id, fromPort: 'signal',   to: n2.id, toPort: 'trigger', color: PORT_COLORS.signal, label: '' },
          { id: makeEdgeId(), from: n2.id, fromPort: 'response', to: n3.id, toPort: 'a',       color: PORT_COLORS.any,    label: 'records' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'result',   to: n4.id, toPort: '',        color: PORT_COLORS.any,    label: 'batch' },
          { id: makeEdgeId(), from: n4.id, fromPort: 'text',     to: n5.id, toPort: 'a',       color: PORT_COLORS.text,   label: 'ai' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'result',   to: n5.id, toPort: 'b',       color: PORT_COLORS.any,    label: 'orig' },
          { id: makeEdgeId(), from: n5.id, fromPort: 'result',   to: n6.id, toPort: 'in',      color: PORT_COLORS.any,    label: '' },
          { id: makeEdgeId(), from: n6.id, fromPort: 'response', to: n7.id, toPort: 'data',    color: PORT_COLORS.any,    label: '' },
        ],
      }
    },
  },

  // 5. GitHub Code Review Agent
  {
    id: 'auto_code_review',
    name: 'GitHub Code Review Agent',
    description: 'Auto-reviews PRs for security issues, code quality, and posts structured feedback as GitHub comments.',
    color: '#24292E',
    icon: '🐙',
    complexity: 'Advanced',
    tags: ['automation', 'devops', 'github', 'ai', 'n8n'],
    makeWorkspace: () => {
      const n1 = createNode('trigger', 60, 200, { kind: 'trigger', title: 'PR Opened', content: 'Triggers on GitHub pull_request.opened or pull_request.synchronize webhook event.', tags: ['trigger', 'webhook'], triggerType: 'webhook', webhookPath: '/webhooks/github-pr' })
      const n2 = createNode('webhook', 360, 60, { kind: 'webhook', title: 'Fetch Diff', content: 'GET the PR diff from GitHub API to get changed files and line-by-line changes.', tags: ['webhook'], endpoint: 'https://api.github.com/repos/{owner}/{repo}/pulls/{pr}/files', method: 'GET', service: 'GitHub API' })
      const n3 = createNode('logic', 360, 280, { kind: 'logic', title: 'Security Scan', content: 'Static analysis: detect hardcoded secrets, SQL injection patterns, missing auth checks, dangerous eval() calls, unvalidated inputs.', tags: ['logic', 'security'], operation: 'validate' })
      const n4 = createNode('prompt', 700, 170, { kind: 'prompt', title: 'AI Review', content: 'Review this code diff. Identify: bugs, security issues, performance anti-patterns, missing error handling. Format as GitHub review comments with file/line references. Be specific and actionable.', tags: ['prompt'] })
      const n5 = createNode('logic', 700, 360, { kind: 'logic', title: 'Merge Feedback', content: 'Combine static analysis flags with AI review. Deduplicate. Prioritize critical security issues at top.', tags: ['logic'], operation: 'merge' })
      const n6 = createNode('webhook', 1020, 180, { kind: 'webhook', title: 'Post Review', content: 'POST review comments to GitHub PR review API. Set review state based on severity (APPROVE / REQUEST_CHANGES / COMMENT).', tags: ['webhook'], endpoint: 'https://api.github.com/repos/{owner}/{repo}/pulls/{pr}/reviews', method: 'POST', service: 'GitHub API' })
      const n7 = createNode('output', 1020, 360, { kind: 'output', title: 'Review Report', content: '', tags: ['output'], format: 'markdown' })
      return {
        nodes: [n1, n2, n3, n4, n5, n6, n7],
        edges: [
          { id: makeEdgeId(), from: n1.id, fromPort: 'signal',   to: n2.id, toPort: 'payload', color: PORT_COLORS.signal, label: '' },
          { id: makeEdgeId(), from: n2.id, fromPort: 'response', to: n3.id, toPort: 'a',        color: PORT_COLORS.any,   label: 'diff' },
          { id: makeEdgeId(), from: n2.id, fromPort: 'response', to: n4.id, toPort: '',         color: PORT_COLORS.any,   label: 'diff' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'result',   to: n5.id, toPort: 'a',        color: PORT_COLORS.any,   label: 'flags' },
          { id: makeEdgeId(), from: n4.id, fromPort: 'text',     to: n5.id, toPort: 'b',        color: PORT_COLORS.text,  label: 'ai' },
          { id: makeEdgeId(), from: n5.id, fromPort: 'result',   to: n6.id, toPort: 'payload',  color: PORT_COLORS.any,   label: '' },
          { id: makeEdgeId(), from: n6.id, fromPort: 'response', to: n7.id, toPort: 'data',     color: PORT_COLORS.any,   label: '' },
        ],
      }
    },
  },

  // 6. Scheduled Intelligence Report
  {
    id: 'auto_weekly_report',
    name: 'Scheduled Intelligence Report',
    description: 'Weekly cron that pulls metrics from 3 sources, synthesizes with AI, and posts a digest to Slack.',
    color: '#F59E0B',
    icon: '📊',
    complexity: 'Intermediate',
    tags: ['automation', 'analytics', 'slack', 'scheduled', 'n8n'],
    makeWorkspace: () => {
      const n1 = createNode('trigger', 60, 200, { kind: 'trigger', title: 'Weekly Cron', content: 'Every Monday at 9:00 AM — kicks off the weekly intelligence report pipeline.', tags: ['trigger', 'cron'], triggerType: 'schedule', schedule: '0 9 * * 1' })
      const n2 = createNode('connector', 360, 60, { kind: 'connector', title: 'Pull GA4 Metrics', content: 'Fetch last 7 days: sessions, conversions, top pages, traffic sources.', tags: ['connector', 'analytics'], service: 'ga4', serviceCategory: 'marketing', operation: 'run_report', authType: 'oauth' })
      const n3 = createNode('connector', 360, 220, { kind: 'connector', title: 'Pull Linear Issues', content: 'Get all issues closed last week, open P0/P1 bugs, and current sprint velocity.', tags: ['connector', 'linear'], service: 'linear', serviceCategory: 'pm', operation: 'get_issues', authType: 'apikey' })
      const n4 = createNode('connector', 360, 380, { kind: 'connector', title: 'Pull Stripe Revenue', content: 'Fetch last 7 days MRR, new subscriptions, churned accounts, and refunds.', tags: ['connector', 'stripe'], service: 'stripe', serviceCategory: 'ecommerce', operation: 'get_invoices', authType: 'apikey' })
      const n5 = createNode('logic', 720, 220, { kind: 'logic', title: 'Merge Metrics', content: 'Combine all three data sources into a single structured metrics object. Calculate week-over-week deltas.', tags: ['logic'], operation: 'merge' })
      const n6 = createNode('prompt', 720, 380, { kind: 'prompt', title: 'Generate Digest', content: 'Write a concise weekly intelligence digest from these metrics. Lead with the most important trend. Format for Slack: bold headers, emoji indicators (🟢/🔴), max 5 bullet points per section.', tags: ['prompt'] })
      const n7 = createNode('connector', 1060, 220, { kind: 'connector', title: 'Post to Slack', content: 'Post weekly digest to #general-weekly-report channel with thread for team discussion.', tags: ['connector', 'slack'], service: 'slack', serviceCategory: 'communication', operation: 'send_message', authType: 'oauth' })
      const n8 = createNode('output', 1060, 380, { kind: 'output', title: 'Report Archive', content: '', tags: ['output'], format: 'markdown' })
      return {
        nodes: [n1, n2, n3, n4, n5, n6, n7, n8],
        edges: [
          { id: makeEdgeId(), from: n1.id, fromPort: 'signal',   to: n2.id, toPort: 'trigger', color: PORT_COLORS.signal, label: '' },
          { id: makeEdgeId(), from: n1.id, fromPort: 'signal',   to: n3.id, toPort: 'trigger', color: PORT_COLORS.signal, label: '' },
          { id: makeEdgeId(), from: n1.id, fromPort: 'signal',   to: n4.id, toPort: 'trigger', color: PORT_COLORS.signal, label: '' },
          { id: makeEdgeId(), from: n2.id, fromPort: 'response', to: n5.id, toPort: 'a',       color: PORT_COLORS.any,   label: 'ga4' },
          { id: makeEdgeId(), from: n3.id, fromPort: 'response', to: n5.id, toPort: 'b',       color: PORT_COLORS.any,   label: 'linear' },
          { id: makeEdgeId(), from: n4.id, fromPort: 'response', to: n5.id, toPort: '',        color: PORT_COLORS.any,   label: 'stripe' },
          { id: makeEdgeId(), from: n5.id, fromPort: 'result',   to: n6.id, toPort: '',        color: PORT_COLORS.any,   label: 'metrics' },
          { id: makeEdgeId(), from: n6.id, fromPort: 'text',     to: n7.id, toPort: 'in',      color: PORT_COLORS.text,  label: '' },
          { id: makeEdgeId(), from: n7.id, fromPort: 'response', to: n8.id, toPort: 'data',    color: PORT_COLORS.any,   label: '' },
        ],
      }
    },
  },
]

// ── Merged export ─────────────────────────────────────────────────────────────

export const ALL_TEMPLATES: WorkspaceTemplate[] = [
  ...WORKSPACE_TEMPLATES,
  ...AUTOMATION_TEMPLATES,
]
