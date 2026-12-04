import { useCallback, useSyncExternalStore } from 'react'
import { read, subscribe, write, type Key, type Value } from '../services/storage'
export function useStore<K extends Key>(key: K) {
  const value = useSyncExternalStore(subscribe, () => read(key))
  const set = useCallback((next: Value<K> | ((v: Value<K>) => Value<K>)) => write(key, typeof next === 'function' ? (next as (v: Value<K>) => Value<K>)(read(key)) : next), [key])
  return [value, set] as const
}
export function useToggle(key: 'favourites' | 'savedInspiration') {
  const [ids, set] = useStore(key)
  return { ids, has: (id: string) => ids.includes(id), toggle: (id: string) => set((a) => a.includes(id) ? a.filter((x) => x !== id) : [...a, id]) }
}
