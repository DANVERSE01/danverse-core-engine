// vitest setup — runs before every test file

// ── localStorage mock ──────────────────────────────────────────────────────
const _store: Record<string, string> = {}
const localStorageMock = {
  getItem:    (k: string) => _store[k] ?? null,
  setItem:    (k: string, v: string) => { _store[k] = v },
  removeItem: (k: string) => { delete _store[k] },
  clear:      () => { Object.keys(_store).forEach((k) => delete _store[k]) },
  get length() { return Object.keys(_store).length },
  key:        (i: number) => Object.keys(_store)[i] ?? null,
}
Object.defineProperty(globalThis, 'localStorage', { value: localStorageMock, writable: true })

// ── navigator.storage mock ─────────────────────────────────────────────────
Object.defineProperty(globalThis, 'navigator', {
  value: { storage: { estimate: async () => ({ quota: 100_000_000, usage: 10_000 }) } },
  writable: true,
})

// ── crypto.randomUUID mock ─────────────────────────────────────────────────
let _uuid = 0
Object.defineProperty(globalThis, 'crypto', {
  value: { randomUUID: () => `test-uuid-${++_uuid}` },
  writable: true,
})

// ── URL.createObjectURL mock ───────────────────────────────────────────────
Object.defineProperty(URL, 'createObjectURL', { value: () => 'blob:mock', writable: true })
Object.defineProperty(URL, 'revokeObjectURL', { value: () => undefined,   writable: true })

// Reset localStorage between tests
import { beforeEach } from 'vitest'
beforeEach(() => localStorageMock.clear())
