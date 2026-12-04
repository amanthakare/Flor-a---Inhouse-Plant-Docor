import { useState } from 'react'
import { LuBookmark } from 'react-icons/lu'
import { Empty, Img, PageHead } from '../../components/ui'
import { inspirations } from '../../data/editorial'
import { pick } from '../../data/plants'
import { Link, useLocation } from '../../components/navigation/router'
import { useToggle } from '../../hooks/useStore'

const ratios = { tall: 'aspect-[3/4]', square: 'aspect-square', wide: 'aspect-[4/3]' }
export default function Inspiration() {
  const { query } = useLocation()
  const saved = useToggle('savedInspiration')
  const [q, setQ] = useState(query.get('q') ?? '')
  const [cat, setCat] = useState('')
  const [savedOnly, setSavedOnly] = useState(query.get('saved') === '1')
  const cats = [...new Set(inspirations.map((i) => i.category))]
  const shown = inspirations.filter((i) => (!cat || i.category === cat) && (!savedOnly || saved.has(i.id)) && `${i.title} ${i.category} ${i.note} ${pick(i.plants).map((p) => p.name).join(' ')}`.toLowerCase().includes(q.trim().toLowerCase()))
  return (
    <>
      <PageHead eyebrow="The gallery" title="Inspiration," accent="collected">Curated styling ideas paired with reference photography and plants to try.</PageHead>
      <div className="wrap">
        <label className="field max-w-lg">Search inspiration<input type="search" className="input !rounded-full" value={q} placeholder="shelf, office, pothos…" onChange={(e) => setQ(e.target.value)} /></label>
        <div className="mt-4 flex flex-wrap gap-2" role="group" aria-label="Category">{['', ...cats].map((c) => <button key={c} type="button" className="chip" aria-pressed={cat === c} onClick={() => setCat(c)}>{c || 'All'}</button>)}<button type="button" className="chip" aria-pressed={savedOnly} onClick={() => setSavedOnly(!savedOnly)}>Saved ({saved.ids.length})</button></div>
        <p role="status" className="my-5 text-sm font-semibold">{shown.length} {shown.length === 1 ? 'idea' : 'ideas'}</p>
        {shown.length ? <div className="gap-6 sm:columns-2 lg:columns-3">{shown.map((i) => <article key={i.id} className="mb-10 break-inside-avoid">
          <div className="relative"><Img photo={i.photo} label={false} className={`rounded-3xl ${ratios[i.ratio]}`} />
            <button type="button" aria-pressed={saved.has(i.id)} aria-label={`${saved.has(i.id) ? 'Unsave' : 'Save'} ${i.title}`} onClick={() => saved.toggle(i.id)} className="absolute right-3 top-3 grid h-11 w-11 place-items-center rounded-full bg-cream/95 text-forest shadow"><LuBookmark aria-hidden className={saved.has(i.id) ? 'fill-forest' : ''} /></button></div>
          <p className="eyebrow mt-4">{i.category}</p><h2 className="text-2xl text-forest">{i.title}</h2><p className="mt-1 text-sm">{i.note}</p>
          <p className="mt-2 flex flex-wrap gap-x-3 text-sm">{pick(i.plants).map((p) => <Link key={p.slug} to={`/plants/${p.slug}`} className="py-1 font-display italic text-earth underline">{p.name}</Link>)}</p>
        </article>)}</div> : <Empty title={savedOnly ? 'No saved ideas here' : 'No ideas match'}><button type="button" className="btn mt-3" onClick={() => { setQ(''); setCat(''); setSavedOnly(false) }}>Show everything</button></Empty>}
      </div>
    </>
  )
}
