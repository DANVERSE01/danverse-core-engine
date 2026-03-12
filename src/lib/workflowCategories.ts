// ─────────────────────────────────────────────────────────────────────────────
// Workflow Category Taxonomy  v1.3
//
// Extended from n8n-workflows-main taxonomy. 8 original creative categories +
// 4 new automation-relevant categories added in v1.3.
// ─────────────────────────────────────────────────────────────────────────────

export const WORKFLOW_CATEGORIES = [
  // Original creative categories
  { id: 'creative-design',    label: 'Creative Design',     icon: '◈', color: '#a78bfa' },
  { id: 'ai-pipeline',        label: 'AI Pipeline',         icon: '✦', color: '#00e5b4' },
  { id: 'brand-identity',     label: 'Brand & Identity',    icon: '⬡', color: '#818cf8' },
  { id: 'content-production', label: 'Content Production',  icon: '◎', color: '#fb923c' },
  { id: 'research-synthesis', label: 'Research & Synthesis',icon: '▤', color: '#34d399' },
  { id: 'prompt-engineering', label: 'Prompt Engineering',  icon: '⊳', color: '#60a5fa' },
  { id: 'visual-direction',   label: 'Visual Direction',    icon: '▣', color: '#f472b6' },
  { id: 'data-analysis',      label: 'Data & Analysis',     icon: '◐', color: '#f59e0b' },
  // v1.3 new automation categories
  { id: 'automation',         label: 'Automation',          icon: '⚡', color: '#F59E0B' },
  { id: 'devops',             label: 'DevOps & CI/CD',      icon: '⚙️', color: '#FB923C' },
  { id: 'communication',      label: 'Communication',       icon: '💬', color: '#60A5FA' },
  { id: 'integration',        label: 'Integration',         icon: '⟡', color: '#06B6D4' },
] as const

export type WorkflowCategoryId = typeof WORKFLOW_CATEGORIES[number]['id']

export interface WorkflowCategoryEntry {
  id: WorkflowCategoryId
  label: string
  icon: string
  color: string
}

export function getCategoryById(id: WorkflowCategoryId): WorkflowCategoryEntry | undefined {
  return WORKFLOW_CATEGORIES.find((c) => c.id === id)
}
