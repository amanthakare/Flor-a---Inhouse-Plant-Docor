import { LuArrowLeft, LuPlus, LuCheck } from 'react-icons/lu'
import { Empty, Img } from '../../components/ui'
import { FavButton, PlantGrid } from '../../components/plant-cards/PlantCard'
import { categoryLabels, lightLabel, plantBySlug, plants } from '../../data/plants'
import { companions } from '../../utils/compat'
import { Link } from '../../components/navigation/router'
import { useStore } from '../../hooks/useStore'
import { newPlant } from '../PlantCare/newPlant'

export default function PlantDetails({ slug }: { slug: string }) {
  const p = plantBySlug(slug)
  const [mine, setMine] = useStore('myPlants')
  if (!p) return <div className="wrap pt-20"><Empty as="h1" title="That plant isn’t in the library"><Link to="/plants" className="btn mt-4">Browse all plants</Link></Empty></div>
  const owned = mine.filter((m) => m.slug === p.slug).length
  const facts: [string, string][] = [['Difficulty', p.difficulty], ['Light', p.light.map((l) => lightLabel[l]).join(', ')], ['Watering', `About every ${p.waterDays} days`], ['Humidity', p.humidity], ['Mature height', `About ${p.heightCm} cm`], ['Ideal placement', p.placement], ['Pet safety', p.petSafe ? 'Generally non-toxic to cats and dogs' : 'Toxic if chewed; keep out of reach']]
  const friends = companions(p, plants).slice(0, 4)
  return (
    <article>
      <div className="wrap pt-8"><Link to="/plants" className="inline-flex items-center gap-2 py-2 text-sm font-semibold"><LuArrowLeft aria-hidden />Botanical library</Link></div>
      <div className="wrap mt-4 grid gap-10 lg:grid-cols-2 lg:gap-16">
        <Img photo={p.photo} eager className="arch aspect-[4/5] w-full self-start lg:sticky lg:top-28" />
        <div className="min-w-0">
          <p className="eyebrow">{p.categories.map((c) => categoryLabels[c]).join(' · ')}</p>
          <h1 className="mt-3 text-5xl text-forest md:text-7xl">{p.name}</h1>
          <p className="font-display text-xl italic text-earth">{p.scientific}</p>
          <p className="mt-6 text-lg leading-relaxed">{p.description}</p>
          <div className="mt-6 flex flex-wrap gap-3">
            <button type="button" className="btn" onClick={() => setMine((a) => [...a, newPlant(p)])}><LuPlus aria-hidden />Add to My Plants</button>
            <FavButton slug={p.slug} name={p.name} withText />
          </div>
          <p role="status" className="mt-3 min-h-6 text-sm">{owned > 0 && <><LuCheck aria-hidden className="mr-1 inline" />{owned} in My Plants. <Link to="/care" className="underline">Manage care</Link></>}</p>
          <dl className="mt-6 divide-y divide-ink/15 border-y border-ink/15">{facts.map(([k, v]) => <div key={k} className="grid grid-cols-[8rem_1fr] gap-4 py-3"><dt className="text-sm font-bold text-earth">{k}</dt><dd className="capitalize-first">{v.charAt(0).toUpperCase() + v.slice(1)}</dd></div>)}</dl>
          <h2 className="mt-10 text-3xl text-forest">Styling suggestion</h2><p className="mt-3 rounded-3xl bg-beige p-6 font-display text-xl italic">{p.styling}</p>
          <h2 className="mt-10 text-3xl text-forest">Care instructions</h2><ol className="mt-4 list-decimal space-y-2 pl-5">{p.care.map((c) => <li key={c}>{c}</li>)}</ol>
        </div>
      </div>
      <section className="wrap mt-24"><p className="eyebrow">Compatibility guide</p><h2 className="mt-2 text-4xl text-forest">Good neighbours</h2><p className="mt-2 mb-10 max-w-xl text-ink/70">Only plants sharing a light level, a similar watering rhythm and compatible humidity are shown.</p>{friends.length ? <PlantGrid plants={friends} /> : <Empty title="Best grown on its own" />}</section>
    </article>
  )
}
