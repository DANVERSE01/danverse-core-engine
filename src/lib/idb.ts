// ─────────────────────────────────────────────────────────────────────────────
// DANVERSE-SYSTEM — IndexedDB adapter  v1.4
//
// Drop-in key/value store with the same sync-looking API surface as the
// localStorage layer, but backed by IndexedDB for large workspace support.
// Falls back gracefully to localStorage if IDB is unavailable.
// ─────────────────────────────────────────────────────────────────────────────

const DB_NAME    = 'danverse_idb'
const DB_VERSION = 1
const STORE_NAME = 'kv'

// ── Open (once per session) ───────────────────────────────────────────────────

let _db: IDBDatabase | null = null
let _dbPromise: Promise<IDBDatabase | null> | null = null

export function openIDB(): Promise<IDBDatabase | null> {
  if (_db) return Promise.resolve(_db)
  if (_dbPromise) return _dbPromise

  _dbPromise = new Promise((resolve) => {
    if (typeof indexedDB === 'undefined') { resolve(null); return }

    const req = indexedDB.open(DB_NAME, DB_VERSION)
    req.onupgradeneeded = (e) => {
      const db = (e.target as IDBOpenDBRequest).result
      if (!db.objectStoreNames.contains(STORE_NAME)) {
        db.createObjectStore(STORE_NAME)
      }
    }
    req.onsuccess = (e) => {
      _db = (e.target as IDBOpenDBRequest).result
      resolve(_db)
    }
    req.onerror = () => resolve(null)   // fall back to localStorage
  })

  return _dbPromise
}

// ── Primitives ────────────────────────────────────────────────────────────────

export async function idbGet(key: string): Promise<string | null> {
  const db = await openIDB()
  if (!db) return localStorage.getItem(key)

  return new Promise((resolve) => {
    const tx  = db.transaction(STORE_NAME, 'readonly')
    const req = tx.objectStore(STORE_NAME).get(key)
    req.onsuccess = () => resolve((req.result as string) ?? null)
    req.onerror   = () => resolve(localStorage.getItem(key))
  })
}

export async function idbSet(key: string, value: string): Promise<boolean> {
  const db = await openIDB()
  if (!db) {
    try { localStorage.setItem(key, value); return true } catch { return false }
  }

  return new Promise((resolve) => {
    const tx  = db.transaction(STORE_NAME, 'readwrite')
    const req = tx.objectStore(STORE_NAME).put(value, key)
    req.onsuccess = () => resolve(true)
    req.onerror   = () => {
      // IDB failed — try localStorage as last resort
      try { localStorage.setItem(key, value); resolve(true) } catch { resolve(false) }
    }
  })
}

export async function idbDelete(key: string): Promise<void> {
  const db = await openIDB()
  if (!db) { localStorage.removeItem(key); return }

  return new Promise((resolve) => {
    const tx = db.transaction(STORE_NAME, 'readwrite')
    tx.objectStore(STORE_NAME).delete(key)
    tx.oncomplete = () => { localStorage.removeItem(key); resolve() }
    tx.onerror    = () => { localStorage.removeItem(key); resolve() }
  })
}

export async function idbGetAllKeys(prefix: string): Promise<string[]> {
  const db = await openIDB()
  if (!db) {
    return Object.keys(localStorage).filter((k) => k.startsWith(prefix))
  }

  return new Promise((resolve) => {
    const tx  = db.transaction(STORE_NAME, 'readonly')
    const req = tx.objectStore(STORE_NAME).getAllKeys()
    req.onsuccess = () => {
      const keys = (req.result as string[]).filter((k) => k.startsWith(prefix))
      resolve(keys)
    }
    req.onerror = () => resolve(
      Object.keys(localStorage).filter((k) => k.startsWith(prefix))
    )
  })
}

export async function idbClearPrefix(prefix: string): Promise<void> {
  const keys = await idbGetAllKeys(prefix)
  await Promise.all(keys.map((k) => idbDelete(k)))
}

// ── Migration helper ──────────────────────────────────────────────────────────
// On first IDB open, copy any existing localStorage danverse keys to IDB.
// This lets existing users keep their data after upgrading.

export async function migrateFromLocalStorage(): Promise<void> {
  const db = await openIDB()
  if (!db) return

  const PREFIX = 'danverse_v1'
  const migratedKey = `${PREFIX}:idb_migrated`
  if (localStorage.getItem(migratedKey)) return

  const keys = Object.keys(localStorage).filter((k) => k.startsWith(PREFIX))
  for (const key of keys) {
    const val = localStorage.getItem(key)
    if (val) await idbSet(key, val)
  }

  localStorage.setItem(migratedKey, '1')
}
