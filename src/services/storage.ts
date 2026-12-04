import { z } from 'zod'
import { designSchema, journalSchema, myPlantSchema, type MyPlant } from './schema'
import { addDays, todayISO } from '../utils/dates'

const PREFIX = 'verdant:v1:'
/** Invalid array entries are dropped individually, so one bad record never wipes the rest. */
const list = <T extends z.ZodTypeAny>(item: T) => z.array(z.unknown()).transform((a) => a.flatMap((x) => { const r = item.safeParse(x); return r.success ? [r.data as z.infer<T>] : [] }))

function sample(): MyPlant[] {
  const t = todayISO()
  return [
    { id: 'sample-1', slug: 'monstera-deliciosa', nickname: 'Window Monstera', adopted: addDays(t, -120), light: 'bright', health: 'thriving', every: { water: 8, fertilize: 30, repot: 365 }, last: { water: addDays(t, -10), fertilize: addDays(t, -12) }, notes: 'Sample plant. Edit or remove it any time.', log: [] },
    { id: 'sample-2', slug: 'snake-plant', nickname: 'Hallway Snake Plant', adopted: addDays(t, -60), light: 'low', health: 'steady', every: { water: 18, fertilize: 60, repot: 540 }, last: { water: addDays(t, -15), fertilize: addDays(t, -20) }, notes: 'Sample plant.', log: [] },
  ]
}
export const schemas = {
  favourites: list(z.string()),
  savedInspiration: list(z.string()),
  myPlants: list(myPlantSchema),
  journal: list(journalSchema),
  designs: list(designSchema),
  prefs: z.object({ theme: z.string().catch('japandi'), room: z.string().catch('living-room'), southern: z.boolean().catch(false), notify: z.boolean().catch(false), petSafe: z.boolean().catch(false) }),
}
export type Key = keyof typeof schemas
export type Value<K extends Key> = z.output<(typeof schemas)[K]>
const defaults: { [K in Key]: () => Value<K> } = {
  favourites: () => [], savedInspiration: () => [], myPlants: sample, journal: () => [], designs: () => [],
  prefs: () => ({ theme: 'japandi', room: 'living-room', southern: false, notify: false, petSafe: false }),
}
const cache = new Map<Key, unknown>()
const listeners = new Set<() => void>()
export function read<K extends Key>(key: K): Value<K> {
  if (cache.has(key)) return cache.get(key) as Value<K>
  let value: Value<K> | undefined
  try {
    const raw = localStorage.getItem(PREFIX + key)
    if (raw !== null) { const r = schemas[key].safeParse(JSON.parse(raw)); if (r.success) value = r.data as Value<K> }
  } catch { /* unavailable or corrupt storage falls back to defaults */ }
  value ??= defaults[key]()
  cache.set(key, value)
  return value
}
/** Returns false if the browser refused to persist (private mode or quota). */
export function write<K extends Key>(key: K, value: Value<K>): boolean {
  try { localStorage.setItem(PREFIX + key, JSON.stringify(value)) } catch { return false }
  cache.set(key, value)
  listeners.forEach((l) => l())
  return true
}
export function subscribe(l: () => void) {
  listeners.add(l)
  const onStorage = () => { cache.clear(); l() }
  window.addEventListener('storage', onStorage)
  return () => { listeners.delete(l); window.removeEventListener('storage', onStorage) }
}
export const uid = () => Date.now().toString(36) + Math.random().toString(36).slice(2, 8)
