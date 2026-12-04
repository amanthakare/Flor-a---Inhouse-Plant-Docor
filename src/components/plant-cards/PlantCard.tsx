import { LuHeart, LuDroplets, LuSun, LuPawPrint } from 'react-icons/lu'
import type { Plant } from '../../types'
import { Img } from '../ui'
import { Link } from '../navigation/router'
import { useToggle } from '../../hooks/useStore'
import { lightLabel } from '../../data/plants'

export function FavButton({ slug, name, withText = false }: { slug: string; name: string; withText?: boolean }) {
  const fav = useToggle('favourites')
  const on = fav.has(slug)
  return (
    <button type="button" aria-pressed={on} aria-label={`${on ? 'Remove' : 'Add'} ${name} ${on ? 'from' : 'to'} favourites`} onClick={() => fav.toggle(slug)}
      className={withText ? 'btn btn-ghost' : 'grid h-11 w-11 place-items-center rounded-full bg-cream/95 text-forest shadow-md'}>
      <LuHeart aria-hidden className={on ? 'fill-earth text-earth' : ''} />{withText && (on ? 'Saved' : 'Save to favourites')}
    </button>
  )
}
export function PlantCard({ plant, note }: { plant: Plant; note?: string }) {
  return (
    <article className="group relative flex min-w-0 flex-col">
      <Link to={`/plants/${plant.slug}`} className="block">
        <Img photo={plant.photo} className="arch aspect-[4/5] transition-transform duration-500 group-hover:-translate-y-1" />
        <h3 className="mt-4 text-xl text-forest">{plant.name}</h3>
        <p className="font-display text-sm italic text-earth">{plant.scientific}</p>
      </Link>
      <div className="absolute right-3 top-14"><FavButton slug={plant.slug} name={plant.name} /></div>
      <ul className="mt-2 flex flex-wrap gap-x-4 gap-y-1 text-xs text-ink/75">
        <li className="capitalize">{plant.difficulty}</li>
        <li className="flex items-center gap-1"><LuSun aria-hidden />{plant.light.map((l) => lightLabel[l].split(' ')[0]).join(' / ')}</li>
        <li className="flex items-center gap-1"><LuDroplets aria-hidden />Every {plant.waterDays} days</li>
        <li className="flex items-center gap-1"><LuPawPrint aria-hidden />{plant.petSafe ? 'Pet safe' : 'Toxic to pets'}</li>
        <li className="capitalize">{plant.humidity} humidity</li>
        <li>Up to {plant.heightCm} cm</li>
      </ul>
      <p className="mt-1 text-xs text-ink/70">{plant.placement}</p>
      {note && <p className="mt-2 text-sm">{note}</p>}
    </article>
  )
}
export function PlantGrid({ plants }: { plants: Plant[] }) {
  return <div className="grid grid-cols-1 gap-x-6 gap-y-12 min-[520px]:grid-cols-2 lg:grid-cols-4">{plants.map((p) => <PlantCard key={p.slug} plant={p} />)}</div>
}
