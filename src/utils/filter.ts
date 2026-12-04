import type { Category, Difficulty, Light, Plant } from '../types'
export interface Filters { q: string; category: Category | ''; light: Light | ''; difficulty: Difficulty | ''; pet: '' | 'safe' | 'toxic'; sort: 'name' | 'easy' | 'water' | 'height'; favOnly: boolean }
export const noFilters: Filters = { q: '', category: '', light: '', difficulty: '', pet: '', sort: 'name', favOnly: false }
const rank = { easy: 0, moderate: 1, expert: 2 }
export function filterPlants(all: Plant[], f: Filters, favs: string[]) {
  const q = f.q.trim().toLowerCase()
  return all.filter((p) => (!q || `${p.name} ${p.scientific}`.toLowerCase().includes(q))
    && (!f.category || p.categories.includes(f.category)) && (!f.light || p.light.includes(f.light))
    && (!f.difficulty || p.difficulty === f.difficulty) && (!f.pet || p.petSafe === (f.pet === 'safe'))
    && (!f.favOnly || favs.includes(p.slug)))
    .sort((a, b) => f.sort === 'easy' ? rank[a.difficulty] - rank[b.difficulty] || a.name.localeCompare(b.name)
      : f.sort === 'water' ? b.waterDays - a.waterDays : f.sort === 'height' ? b.heightCm - a.heightCm : a.name.localeCompare(b.name))
}
