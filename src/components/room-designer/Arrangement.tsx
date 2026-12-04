import type { Plant, Size } from '../../types'
import type { DesignItem } from '../../services/schema'
import { PlantArt } from './PlantArt'

export interface Slot { plant: Plant; x: number; y: number; size: Size; pot: DesignItem['pot']; where: string }
export const sizeWidth: Record<Size, number> = { small: 11, medium: 16, large: 23 }
/** Static front-view sketch: x/y mark the base of each pot as a percentage. */
export function Arrangement({ slots, rail = false, label }: { slots: Slot[]; rail?: boolean; label: string }) {
  return (
    <figure>
      <div role="img" aria-label={`${label}: ${slots.map((s) => `${s.plant.name} ${s.where}`).join(', ')}`} className="sunlight relative aspect-[4/3] w-full overflow-hidden rounded-3xl bg-beige">
        <div className="absolute inset-x-0 bottom-0 h-1/5 bg-earth/25" />
        {rail && <div className="absolute inset-x-0 top-[48%] h-2 bg-ink/50" />}
        {slots.map((s, i) => <div key={i} className="absolute -translate-x-1/2 -translate-y-full" style={{ left: `${s.x}%`, top: `${s.y}%`, width: `${sizeWidth[s.size]}%` }}><PlantArt form={s.plant.form} pot={s.pot} className="w-full" /><span className="absolute -top-1 left-1/2 grid h-5 w-5 -translate-x-1/2 place-items-center rounded-full bg-forest text-[10px] font-bold text-cream">{i + 1}</span></div>)}
      </div>
      <figcaption className="mt-2 text-xs text-ink/70">Illustrated layout guide, not to scale.</figcaption>
    </figure>
  )
}
