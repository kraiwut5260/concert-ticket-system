import type { Database } from '@/core/models'

const STORAGE_KEY = 'concert_ticket_db_v1'
const SEED_URL = '/data/db.json'

let memoryDb: Database | null = null
let loading: Promise<Database> | null = null

function clone<T>(value: T): T {
  return JSON.parse(JSON.stringify(value)) as T
}

export async function loadDb(): Promise<Database> {
  if (memoryDb) return memoryDb
  if (loading) return loading

  loading = (async () => {
    const cached = localStorage.getItem(STORAGE_KEY)
    if (cached) {
      memoryDb = JSON.parse(cached) as Database
      return memoryDb
    }

    const res = await fetch(SEED_URL)
    if (!res.ok) throw new Error('Failed to load JSON database')
    const seed = (await res.json()) as Database
    memoryDb = seed
    persist()
    return memoryDb
  })()

  try {
    return await loading
  } finally {
    loading = null
  }
}

export function getDbSync(): Database {
  if (!memoryDb) throw new Error('Database not loaded. Call loadDb() first.')
  return memoryDb
}

export function persist() {
  if (!memoryDb) return
  localStorage.setItem(STORAGE_KEY, JSON.stringify(memoryDb))
}

export function updateDb(mutator: (db: Database) => void) {
  const db = getDbSync()
  mutator(db)
  persist()
  return db
}

export function resetDb() {
  localStorage.removeItem(STORAGE_KEY)
  memoryDb = null
}

export function snapshotDb(): Database {
  return clone(getDbSync())
}
