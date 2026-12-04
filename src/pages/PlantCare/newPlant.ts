import type { Plant } from '../../types'
import type { MyPlant } from '../../services/schema'
import { uid } from '../../services/storage'
import { todayISO } from '../../utils/dates'
export const newPlant = (p: Plant, extra: Partial<MyPlant> = {}): MyPlant => ({ id: uid(), slug: p.slug, nickname: p.name, adopted: todayISO(), light: p.light[p.light.length - 1]!, health: 'steady', every: { water: p.waterDays, fertilize: p.categories.includes('succulent') ? 60 : 30, repot: 540 }, last: {}, notes: '', log: [], ...extra })
