import { describe, it, expect } from 'vitest'
import { loadWorkspaceList, saveWorkspaceList, loadWorkspaceData, saveWorkspaceData, deleteWorkspaceData, clearAllData, parseImportedJSON } from '../persistence'
import type { WorkspaceMetadata } from '@/types'

const META: WorkspaceMetadata = {
  id: 'ws_001', name: 'Test WS', description: 'A test', color: '#00e5b4',
  createdAt: '2025-01-01T00:00:00.000Z', updatedAt: '2025-01-01T00:00:00.000Z',
  nodeCount: 0, edgeCount: 0,
}

describe('persistence — workspace list', () => {
  it('returns empty array on fresh storage', () => {
    expect(loadWorkspaceList()).toEqual([])
  })

  it('saves and loads workspace list', () => {
    saveWorkspaceList([META])
    expect(loadWorkspaceList()).toEqual([META])
  })

  it('overwrites previous list', () => {
    saveWorkspaceList([META])
    const META2 = { ...META, id: 'ws_002', name: 'Second' }
    saveWorkspaceList([META, META2])
    expect(loadWorkspaceList()).toHaveLength(2)
  })
})

describe('persistence — per-workspace data', () => {
  it('returns null when no data saved', () => {
    expect(loadWorkspaceData('ws_missing')).toBeNull()
  })

  it('saves and loads nodes + edges', () => {
    const nodes = [{ id: 'n1', type: 'prompt' as const, x: 0, y: 0, data: { kind: 'prompt' as const, title: 'P', content: '', tags: [] } }]
    const edges = [{ id: 'e1', from: 'n1', fromPort: 'out', to: 'n2', toPort: 'in', color: '#fff' }]
    saveWorkspaceData('ws_001', nodes, edges)
    const loaded = loadWorkspaceData('ws_001')
    expect(loaded).not.toBeNull()
    expect(loaded!.nodes).toHaveLength(1)
    expect(loaded!.edges).toHaveLength(1)
    expect(loaded!.nodes[0].id).toBe('n1')
  })

  it('deleteWorkspaceData removes the keys', () => {
    saveWorkspaceList([META])
    saveWorkspaceData('ws_001', [], [])
    deleteWorkspaceData('ws_001')
    expect(loadWorkspaceData('ws_001')).toBeNull()
    expect(loadWorkspaceList()).toHaveLength(0)
  })

  it('clearAllData removes all danverse keys', () => {
    saveWorkspaceList([META])
    saveWorkspaceData('ws_001', [], [])
    clearAllData()
    expect(loadWorkspaceList()).toHaveLength(0)
    expect(loadWorkspaceData('ws_001')).toBeNull()
  })
})

describe('persistence — parseImportedJSON', () => {
  it('parses wrapped danverse-v1 format', () => {
    const schema = JSON.stringify({
      _format: 'danverse-v1',
      exportedAt: new Date().toISOString(),
      workspace: { nodes: [], edges: [] },
    })
    const r = parseImportedJSON(schema)
    expect(r).not.toBeNull()
    expect(r!.nodes).toEqual([])
    expect(r!.edges).toEqual([])
  })

  it('parses bare workspace format', () => {
    const r = parseImportedJSON(JSON.stringify({ nodes: [{ id: 'a' }], edges: [] }))
    expect(r).not.toBeNull()
    expect(r!.nodes).toHaveLength(1)
  })

  it('returns null for invalid JSON', () => {
    expect(parseImportedJSON('not json')).toBeNull()
  })

  it('returns null when nodes or edges missing', () => {
    expect(parseImportedJSON(JSON.stringify({ nodes: [] }))).toBeNull()
    expect(parseImportedJSON(JSON.stringify({ edges: [] }))).toBeNull()
  })

  it('returns null for empty string', () => {
    expect(parseImportedJSON('')).toBeNull()
  })
})
