import { describe, it, expect, beforeEach, vi } from 'vitest'
import { exportWorkspaceToJSON, parseImportedJSON } from '../persistence'
import type { Workspace } from '@/types'

// ─────────────────────────────────────────────────────────────────────────────
// Minimal mock workspace
// ─────────────────────────────────────────────────────────────────────────────

const mockWs: Workspace = {
  id: 'ws_test',
  name: 'Test',
  description: '',
  color: '#00e5b4',
  createdAt: '2025-01-01T00:00:00.000Z',
  updatedAt: '2025-01-01T00:00:00.000Z',
  nodeCount: 0,
  edgeCount: 0,
  nodes: [],
  edges: [],
}

// ─────────────────────────────────────────────────────────────────────────────
// parseImportedJSON
// ─────────────────────────────────────────────────────────────────────────────

describe('parseImportedJSON', () => {
  it('parses a valid wrapped danverse-v1 schema', () => {
    const schema = {
      _format: 'danverse-v1',
      exportedAt: new Date().toISOString(),
      workspace: { nodes: [], edges: [] },
    }
    const result = parseImportedJSON(JSON.stringify(schema))
    expect(result).not.toBeNull()
    expect(result?.nodes).toEqual([])
    expect(result?.edges).toEqual([])
  })

  it('parses a bare workspace object (no _format wrapper)', () => {
    const bare = { nodes: [{ id: 'n1' }], edges: [] }
    const result = parseImportedJSON(JSON.stringify(bare))
    expect(result).not.toBeNull()
    expect(result?.nodes).toHaveLength(1)
  })

  it('returns null for invalid JSON', () => {
    expect(parseImportedJSON('not json {')).toBeNull()
  })

  it('returns null when nodes is missing', () => {
    const bad = JSON.stringify({ edges: [] })
    expect(parseImportedJSON(bad)).toBeNull()
  })

  it('returns null when edges is not an array', () => {
    const bad = JSON.stringify({ nodes: [], edges: 'bad' })
    expect(parseImportedJSON(bad)).toBeNull()
  })
})

// ─────────────────────────────────────────────────────────────────────────────
// exportWorkspaceToJSON — DOM-side behaviour (mocked)
// ─────────────────────────────────────────────────────────────────────────────

describe('exportWorkspaceToJSON', () => {
  beforeEach(() => {
    // Mock DOM APIs not available in jsdom/happy-dom
    vi.stubGlobal('URL', {
      createObjectURL: vi.fn(() => 'blob:mock'),
      revokeObjectURL: vi.fn(),
    })
    vi.spyOn(document, 'createElement').mockReturnValue({
      click: vi.fn(),
      set href(_: string) {},
      set download(_: string) {},
    } as unknown as HTMLAnchorElement)
  })

  it('calls document.createElement with "a"', () => {
    exportWorkspaceToJSON(mockWs)
    expect(document.createElement).toHaveBeenCalledWith('a')
  })
})
