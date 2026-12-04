import type { Light, Plant, RoomId, Size } from '../types'

export interface Answers { light: Light; room: RoomId; space: Size; maintenance: 'low' | 'medium' | 'high'; experience: 'new' | 'some' | 'expert'; petSafe: boolean }
export interface Match { plant: Plant; score: number; reasons: string[] }
const sizes: Size[] = ['small', 'medium', 'large']
const roomPlants: Record<RoomId, (p: Plant) => boolean> = {
  'living-room': (p) => p.categories.includes('statement') || p.categories.includes('foliage'),
  bedroom: (p) => p.categories.includes('bedroom'),
  balcony: (p) => p.categories.includes('balcony'),
  kitchen: (p) => p.size === 'small' || p.form === 'trailing',
  bathroom: (p) => p.humidity === 'high',
  'home-office': (p) => p.categories.includes('office'),
  entrance: (p) => p.light.includes('low'),
  dining: (p) => p.categories.includes('flowering') || p.categories.includes('statement'),
  staircase: (p) => p.form === 'trailing' || p.form === 'upright',
  'window-corner': (p) => p.light.includes('bright'),
}

/** Transparent rules. Light and pet safety are hard requirements; everything else adds points. */
export function recommend(all: Plant[], a: Answers): Match[] {
  return all.filter((p) => p.light.includes(a.light) && (!a.petSafe || p.petSafe)).map((plant) => {
    let score = 30
    const reasons = [`Suits ${a.light} light (+30)`]
    const add = (n: number, why: string) => { score += n; reasons.push(`${why} (+${n})`) }
    if (roomPlants[a.room](plant)) add(20, 'Fits the chosen room')
    const gap = sizes.indexOf(plant.size) - sizes.indexOf(a.space)
    if (gap === 0) add(20, 'Matches your available space'); else if (gap < 0) add(8, 'Compact enough for your space')
    const care = plant.waterDays >= 12 ? 'low' : plant.waterDays >= 7 ? 'medium' : 'high'
    if (care === a.maintenance) add(15, `${a.maintenance === 'low' ? 'Infrequent' : a.maintenance === 'medium' ? 'Roughly weekly' : 'Frequent'} watering as you prefer`)
    else if (a.maintenance === 'high') add(6, 'Easier than the effort you can give')
    else if (a.maintenance === 'medium' && care === 'low') add(8, 'Needs less water than you can give')
    const ok = a.experience === 'expert' || plant.difficulty === 'easy' || (a.experience === 'some' && plant.difficulty === 'moderate')
    if (ok) add(15, `${plant.difficulty} difficulty suits your experience`)
    if (a.petSafe) reasons.push('Listed as non-toxic to cats and dogs')
    if (gap > 0) { score -= 15 * gap; reasons.push(`Grows larger than your space (−${15 * gap})`) }
    return { plant, score, reasons }
  }).sort((x, y) => y.score - x.score || x.plant.name.localeCompare(y.plant.name))
}
