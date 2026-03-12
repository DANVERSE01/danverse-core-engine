import type { Workspace, WorkspaceMetadata, ExportSchema } from '@/types'
import { toast } from '@/components/ui/Toast'
import { idbSet, idbDelete, idbGetAllKeys } from './idb'

// ─────────────────────────────────────────────────────────────────────────────
// FIX 1 — Dual-write persistence layer (Sprint 4)
//
// Strategy: dual-write (localStorage + IndexedDB) so reads can always use
// localStorage synchronously on next launch while IDB serves as the large-
// storage backend for workspaces > 5 MB.
//
// Reads: always synchronous via localStorage (Zustand store init).
// Writes: synchronous localStorage write + async IDB write (fire-and-forget).
// Deletes: async IDB delete + sync localStorage remove.
//
// Keys:
//   danverse_v1:index              → WorkspaceMetadata[]
//   danverse_v1:ws_{id}:nodes      → CanvasNode[]
//   danverse_v1:ws_{id}:edges      → CanvasEdge[]
//
// Size guard: warn at 4 MB, refuse write at 5 MB (per key).
// Quota guard: uses navigator.storage.estimate() to detect global quota pressure.
// ─────────────────────────────────────────────────────────────────────────────

const KEY_INDEX = 'danverse_v1:index'
const wsNodesKey = (id: string) => `danverse_v1:ws_${id}:nodes`
const wsEdgesKey = (id: string) => `danverse_v1:ws_${id}:edges`

const STORAGE_WARN_BYTES = 4 * 1024 * 1024   // 4 MB
const STORAGE_MAX_BYTES  = 5 * 1024 * 1024   // 5 MB

// ─────────────────────────────────────────────────────────────────────────────
// Accurate byte-length using TextEncoder (UTF-8, not UTF-16 estimate)
// ─────────────────────────────────────────────────────────────────────────────

function byteLength(s: string): number {
  try {
    return new TextEncoder().encode(s).byteLength
  } catch {
    return s.length * 3  // worst-case UTF-8 fallback
  }
}

// ─────────────────────────────────────────────────────────────────────────────
// Global quota check — async, fire-and-forget.
// Warns at 75%, errors at 90% global origin quota usage.
// ─────────────────────────────────────────────────────────────────────────────

let _lastQuotaCheckMs = 0
const QUOTA_CHECK_INTERVAL_MS = 30_000

async function checkStorageQuota(): Promise<void> {
  const now = Date.now()
  if (now - _lastQuotaCheckMs < QUOTA_CHECK_INTERVAL_MS) return
  _lastQuotaCheckMs = now
  if (!navigator?.storage?.estimate) return
  try {
    const { quota = 0, usage = 0 } = await navigator.storage.estimate()
    if (quota === 0) return
    const pct = usage / quota
    if (pct >= 0.90) {
      toast('⚠ Storage 90%+ full — export workspaces now to avoid data loss.', 'error')
    } else if (pct >= 0.75) {
      toast('Storage 75%+ full. Consider exporting your workspaces.', 'warning')
    }
  } catch { /* Electron contexts may not support estimate() */ }
}

// ─────────────────────────────────────────────────────────────────────────────
// Safe JSON parse
// ─────────────────────────────────────────────────────────────────────────────

function safeParse<T>(raw: string | null, fallback: T): T {
  if (!raw) return fallback
  try { return JSON.parse(raw) as T }
  catch { return fallback }
}

// ─────────────────────────────────────────────────────────────────────────────
// Dual-write: sync localStorage + async IDB
// Returns true if localStorage write succeeded (IDB failure is non-blocking).
// ─────────────────────────────────────────────────────────────────────────────

function dualWrite(key: string, value: string): boolean {
  const bytes = byteLength(value)

  if (bytes > STORAGE_MAX_BYTES) {
    const mb = (bytes / 1024 / 1024).toFixed(1)
    console.warn(`[danverse] Write refused for "${key}": ${mb} MB > 5 MB limit.`)
    toast(
      `Save failed: data (${mb} MB) exceeds 5 MB limit. Export to JSON to preserve your work.`,
      'error'
    )
    return false
  }

  if (bytes > STORAGE_WARN_BYTES) {
    console.warn(`[danverse] Key "${key}" is ${(bytes / 1024 / 1024).toFixed(1)} MB — nearing limit.`)
    toast('Workspace is getting large (4 MB+). Consider exporting to JSON.', 'warning')
  }

  // Sync localStorage write first (keeps reads synchronous on next launch)
  let lsOk = true
  try {
    localStorage.setItem(key, value)
    void checkStorageQuota()  // fire-and-forget
  } catch (err) {
    const isQuota =
      err instanceof DOMException &&
      (err.name === 'QuotaExceededError' || err.name === 'NS_ERROR_DOM_QUOTA_REACHED')
    if (isQuota) {
      toast('Storage full! Export your workspaces immediately to avoid losing data.', 'error')
    } else {
      toast('Failed to save workspace — localStorage write error.', 'error')
    }
    console.error(`[danverse] localStorage write failed for "${key}"`, err)
    lsOk = false
  }

  // Async IDB write (fire-and-forget — IDB is the large-storage backend)
  void idbSet(key, value).catch((err) => {
    console.warn(`[danverse] IDB write failed for "${key}" (non-critical):`, err)
  })

  return lsOk
}

// ─────────────────────────────────────────────────────────────────────────────
// Workspace List (index)
// ─────────────────────────────────────────────────────────────────────────────

export function loadWorkspaceList(): WorkspaceMetadata[] {
  return safeParse<WorkspaceMetadata[]>(localStorage.getItem(KEY_INDEX), [])
}

export function saveWorkspaceList(workspaces: WorkspaceMetadata[]): boolean {
  return dualWrite(KEY_INDEX, JSON.stringify(workspaces))
}

// ─────────────────────────────────────────────────────────────────────────────
// Per-workspace Data
// ─────────────────────────────────────────────────────────────────────────────

export function loadWorkspaceData(id: string): Pick<Workspace, 'nodes' | 'edges'> | null {
  const rawNodes = localStorage.getItem(wsNodesKey(id))
  const rawEdges = localStorage.getItem(wsEdgesKey(id))
  // Both keys missing → workspace data was never saved
  if (rawNodes === null && rawEdges === null) return null
  return {
    nodes: safeParse<Workspace['nodes']>(rawNodes, []),
    edges: safeParse<Workspace['edges']>(rawEdges, []),
  }
}

export function saveWorkspaceData(
  id: string,
  nodes: Workspace['nodes'],
  edges: Workspace['edges']
): boolean {
  const nodesOk = dualWrite(wsNodesKey(id), JSON.stringify(nodes))
  const edgesOk = dualWrite(wsEdgesKey(id), JSON.stringify(edges))
  return nodesOk && edgesOk
}

export function deleteWorkspaceData(id: string): void {
  // Async IDB deletes
  void idbDelete(wsNodesKey(id)).catch(() => {})
  void idbDelete(wsEdgesKey(id)).catch(() => {})
  // Sync localStorage removes
  try {
    localStorage.removeItem(wsNodesKey(id))
    localStorage.removeItem(wsEdgesKey(id))
  } catch { /* ignore */ }
  const list = loadWorkspaceList().filter((ws) => ws.id !== id)
  saveWorkspaceList(list)
}

export function clearAllData(): void {
  // Async IDB clear
  void idbGetAllKeys('danverse_v1:').then((keys) => {
    keys.forEach((k) => { void idbDelete(k).catch(() => {}) })
  }).catch(() => {})

  // Sync localStorage clear
  try {
    localStorage.removeItem(KEY_INDEX)
    const toRemove: string[] = []
    for (let i = 0; i < localStorage.length; i++) {
      const k = localStorage.key(i)
      if (k && k.startsWith('danverse_v1:ws_')) toRemove.push(k)
    }
    toRemove.forEach((k) => localStorage.removeItem(k))
  } catch { /* ignore */ }
}

// ─────────────────────────────────────────────────────────────────────────────
// Import / Export
// ─────────────────────────────────────────────────────────────────────────────

export function exportWorkspaceToJSON(workspace: Workspace): void {
  try {
    const schema: ExportSchema = {
      _format: 'danverse-v1',
      exportedAt: new Date().toISOString(),
      workspace,
    }
    const blob = new Blob([JSON.stringify(schema, null, 2)], { type: 'application/json' })
    const url = URL.createObjectURL(blob)
    const a = document.createElement('a')
    a.href = url
    a.download = `${workspace.name.replace(/\s+/g, '-').toLowerCase()}.danverse.json`
    a.click()
    setTimeout(() => URL.revokeObjectURL(url), 500)
  } catch (err) {
    console.error('[danverse] JSON export failed:', err)
    toast('Export failed — could not generate JSON file.', 'error')
  }
}

export function parseImportedJSON(raw: string): Pick<Workspace, 'nodes' | 'edges'> | null {
  try {
    const parsed = JSON.parse(raw)
    const ws = parsed._format === 'danverse-v1' ? parsed.workspace : parsed
    if (!Array.isArray(ws?.nodes) || !Array.isArray(ws?.edges)) return null
    return { nodes: ws.nodes, edges: ws.edges }
  } catch {
    return null
  }
}
