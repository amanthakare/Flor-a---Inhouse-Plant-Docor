import type { Plant } from '../types'
const h = { low: 0, medium: 1, high: 2 }
/** Companions must share a light level, similar watering rhythm and neighbouring humidity. */
export function compatible(a: Plant, b: Plant) {
  return a.slug !== b.slug && a.light.some((l) => b.light.includes(l)) && Math.max(a.waterDays, b.waterDays) / Math.min(a.waterDays, b.waterDays) <= 1.6 && Math.abs(h[a.humidity] - h[b.humidity]) <= 1 && !(a.humidity !== b.humidity && (a.waterDays >= 14 || b.waterDays >= 14) && (a.humidity === 'high' || b.humidity === 'high'))
}
export const companions = (p: Plant, all: Plant[]) => all.filter((x) => compatible(p, x))
/** Greedy group in which every member is compatible with every other. */
export function compatibleGroup(candidates: Plant[], count: number): Plant[] {
  let best: Plant[] = []
  for (const seed of candidates) {
    const group = [seed]
    for (const c of candidates) if (group.length < count && group.every((g) => compatible(g, c))) group.push(c)
    if (group.length > best.length) best = group
    if (best.length >= count) break
  }
  return best
}
