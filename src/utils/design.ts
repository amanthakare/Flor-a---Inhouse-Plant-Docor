import type { Light, Plant, Size } from '../types'
import { compatibleGroup } from './compat'

export type Care = 'low' | 'any'
export type Zone = 'floor' | 'hanging' | 'railing' | 'shelf'
const pool = (all: Plant[], light: Light, care: Care, preferred: string[]) => all
  .filter((p) => p.light.includes(light) && (care === 'any' || (p.difficulty === 'easy' && p.waterDays >= 7)))
  .sort((a, b) => Number(preferred.includes(b.slug)) - Number(preferred.includes(a.slug)))

/** Corner: a tall anchor first, then companions that are all mutually compatible. */
export function cornerPlants(all: Plant[], size: Size, light: Light, care: Care, preferred: string[]): Plant[] {
  const count = size === 'small' ? 2 : size === 'medium' ? 3 : 4
  const base = pool(all, light, care, preferred).filter((p) => size !== 'small' || p.size !== 'large')
  const group = compatibleGroup(base, count)
  return group.sort((a, b) => b.heightCm - a.heightCm)
}
const zoneFit: Record<Zone, (p: Plant) => boolean> = {
  floor: (p) => p.size !== 'small' && p.form !== 'trailing', hanging: (p) => p.form === 'trailing' || p.form === 'fern',
  railing: (p) => p.size === 'small' || p.form === 'rosette', shelf: (p) => p.heightCm <= 100 && p.form !== 'trailing',
}
/** Balcony: assigns plants to the chosen zones, keeping every pair compatible. */
export function balconyPlan(all: Plant[], size: Size, zones: Zone[], preferred: string[]): { zone: Zone; plant: Plant }[] {
  if (!zones.length) return []
  const total = size === 'small' ? 3 : size === 'medium' ? 5 : 7
  const outdoor = (p: Plant) => Number(p.categories.includes('balcony'))
  const base = pool(all, 'bright', 'any', preferred).sort((a, b) => outdoor(b) - outdoor(a))
  let best: { zone: Zone; plant: Plant }[] = []
  for (const seed of base) {
    const plan: { zone: Zone; plant: Plant }[] = []
    for (let i = 0; i < total; i++) {
      const zone = zones[i % zones.length]!
      const group = [seed, ...plan.map((x) => x.plant)]
      const fits = (p: Plant) => zoneFit[zone](p) && group.every((g) => g.slug === p.slug || compatibleGroup([g, p], 2).length === 2)
      const next = base.find((p) => fits(p) && !plan.some((x) => x.plant.slug === p.slug)) ?? base.find(fits)
      if (next) plan.push({ zone, plant: next })
    }
    const score = (x: typeof plan) => new Set(x.map((i) => i.zone)).size * 100 + new Set(x.map((i) => i.plant.slug)).size * 10 + x.length
    if (score(plan) > score(best)) best = plan
  }
  return best
}
