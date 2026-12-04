import { LuSearch } from 'react-icons/lu'
import { Empty, PageHead, Select } from '../../components/ui'
import { PlantGrid } from '../../components/plant-cards/PlantCard'
import { categoryLabels, lightLabel, plants } from '../../data/plants'
import { filterPlants, noFilters, type Filters } from '../../utils/filter'
import { Link, navigate, useLocation } from '../../components/navigation/router'
import { useStore, useToggle } from '../../hooks/useStore'
import type { Category } from '../../types'

export default function ExplorePlants() {
  const { query } = useLocation()
  const favs = useToggle('favourites').ids
  const [prefs, setPrefs] = useStore('prefs')
  const f: Filters = { q: query.get('q') ?? '', category: (query.get('category') ?? '') as Filters['category'], light: (query.get('light') ?? '') as Filters['light'], difficulty: (query.get('difficulty') ?? '') as Filters['difficulty'], pet: (query.get('pet') ?? (prefs.petSafe ? 'safe' : '')) as Filters['pet'], sort: (query.get('sort') ?? 'name') as Filters['sort'], favOnly: query.get('fav') === '1' }
  const set = (key: string, v: string) => {
    if (key === 'pet') setPrefs({ ...prefs, petSafe: v === 'safe' })
    const next = new URLSearchParams(query); if (v) next.set(key, v); else next.delete(key)
    navigate(`/plants${next.size ? `?${next}` : ''}`, true)
  }
  const reset = () => { setPrefs({ ...prefs, petSafe: false }); navigate('/plants', true) }
  const results = filterPlants(plants, f, favs)
  return (
    <>
      <PageHead eyebrow="Botanical library" title={f.favOnly ? 'Your favourite' : 'Discover your'} accent={f.favOnly ? 'plants' : 'next plant'}>{plants.length} indoor plants with honest care needs. <Link to="/find" className="font-semibold underline">Not sure where to start?</Link></PageHead>
      <section aria-label="Search and filters" className="wrap">
        <div className="rounded-[2rem] bg-beige p-4 md:p-6">
          <label className="relative block"><span className="sr-only">Search plants by name</span><LuSearch aria-hidden className="absolute left-4 top-1/2 -translate-y-1/2 text-moss" /><input type="search" className="input !rounded-full !pl-11" placeholder="Search by common or scientific name" value={f.q} onChange={(e) => set('q', e.target.value)} /></label>
          <div className="mt-4 grid grid-cols-2 gap-3 md:grid-cols-5">
            <Select label="Category" value={f.category} onChange={(v) => set('category', v)} options={[['', 'All categories'], ...Object.entries(categoryLabels) as [Category, string][]]} />
            <Select label="Light" value={f.light} onChange={(v) => set('light', v)} options={[['', 'Any light'], ...Object.entries(lightLabel)]} />
            <Select label="Difficulty" value={f.difficulty} onChange={(v) => set('difficulty', v)} options={[['', 'Any level'], ['easy', 'Easy'], ['moderate', 'Moderate'], ['expert', 'Expert']]} />
            <Select label="Pet safety" value={f.pet} onChange={(v) => set('pet', v)} options={[['', 'All plants'], ['safe', 'Pet safe'], ['toxic', 'Toxic to pets']]} />
            <Select label="Sort by" value={f.sort} onChange={(v) => set('sort', v)} options={[['name', 'Name A–Z'], ['easy', 'Easiest first'], ['water', 'Least watering'], ['height', 'Tallest first']]} />
          </div>
          <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
            <button type="button" className="chip" aria-pressed={f.favOnly} onClick={() => set('fav', f.favOnly ? '' : '1')}>Favourites only</button>
            <p role="status" className="text-sm font-semibold">{results.length} {results.length === 1 ? 'plant' : 'plants'}</p>
            <button type="button" className="text-sm underline" onClick={reset}>Reset filters</button>
          </div>
        </div>
        {f.category === 'air-purifying' && <p className="mt-3 text-sm text-ink/70">*A traditional label. Household plants have a negligible effect on indoor air quality.</p>}
        <div className="mt-12">{results.length ? <PlantGrid plants={results} /> : <Empty title={f.favOnly && !favs.length ? 'No favourites yet' : 'No plants match'}><p>{f.favOnly && !favs.length ? 'Tap the heart on any plant to keep it here.' : 'Try removing a filter.'}</p><button type="button" className="btn mt-5" onClick={reset}>Show the library</button></Empty>}</div>
        {!equalsDefault(f) && <p className="mt-10 text-center text-sm text-ink/70">Filters are kept in the page address, so you can bookmark this view.</p>}
      </section>
    </>
  )
}
const equalsDefault = (f: Filters) => JSON.stringify(f) === JSON.stringify(noFilters)
