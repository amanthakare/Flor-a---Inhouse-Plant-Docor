import { Img, PageHead, Reveal, Swatches, Tabs } from '../../components/ui'
import { PlantGrid } from '../../components/plant-cards/PlantCard'
import { spaces, themes } from '../../data/spaces'
import { pick } from '../../data/plants'
import { Link, navigate, useLocation } from '../../components/navigation/router'
import { useStore } from '../../hooks/useStore'
import { BalconyStudio, CornerGenerator } from './Tools'

export default function StyleYourSpace() {
  const { query } = useLocation()
  const [prefs, setPrefs] = useStore('prefs')
  const tool = (query.get('tool') ?? 'rooms') as 'rooms' | 'themes' | 'corner' | 'balcony'
  const themeId = query.get('theme')
  const view = themeId ? 'themes' : tool
  const room = spaces.find((s) => s.id === (query.get('room') ?? prefs.room)) ?? spaces[0]!
  const theme = themes.find((t) => t.id === (themeId ?? prefs.theme)) ?? themes[0]!
  const ideas: [string, string][] = [['Plant placement', room.placement], ['Planters', room.planters], ['Floor arrangement', room.floor], ['Tabletop', room.tabletop], ['Hanging', room.hanging], ['Shelf', room.shelf], ['Corner', room.corner], ['Light', room.lighting], ['Furniture pairing', room.furniture]]
  return (
    <>
      <PageHead eyebrow="Botanical interior studio" title="Style your" accent="space">Ten rooms, eight points of view, and two planning tools.</PageHead>
      <div className="wrap"><Tabs label="Studio section" value={view} options={[['rooms', 'Rooms'], ['themes', 'Design themes'], ['corner', 'Green Corner Generator'], ['balcony', 'Balcony Studio']]} onChange={(v) => navigate(v === 'rooms' ? '/style' : `/style?tool=${v}`, true)} /></div>
      {view === 'rooms' && <>
        <div className="wrap mt-8 flex gap-3 overflow-x-auto pb-3" role="group" aria-label="Choose a room">{spaces.map((s) => <button key={s.id} type="button" aria-pressed={s.id === room.id} onClick={() => { setPrefs({ ...prefs, room: s.id }); navigate(`/style?room=${s.id}`, true) }} className="w-28 shrink-0 text-center text-xs font-semibold"><Img photo={s.photo} label={false} className={`arch aspect-[3/4] border-4 ${s.id === room.id ? 'border-forest' : 'border-transparent'}`} /><span className="mt-2 block">{s.name}</span></button>)}</div>
        <section key={room.id} className="page wrap mt-10">
          <div className="grid items-end gap-8 lg:grid-cols-[1.5fr_1fr]"><Img photo={room.photo} eager className="aspect-[4/3] rounded-[2.5rem]" /><div><h2 className="text-4xl text-forest md:text-5xl">{room.name}</h2><p className="mt-4 font-display text-xl italic">{room.intro}</p><div className="mt-6"><Swatches colors={room.palette} /></div><Link to={`/my-space?room=${room.id}`} className="btn mt-7">Design this room</Link></div></div>
          <dl className="mt-14 grid gap-x-12 md:grid-cols-2 lg:grid-cols-3">{ideas.map(([k, v]) => <Reveal key={k} className="border-t border-ink/15 py-5"><dt className="font-display text-xl italic text-earth">{k}</dt><dd className="mt-2 leading-relaxed">{v}</dd></Reveal>)}</dl>
          <h3 className="mt-14 mb-8 text-3xl text-forest">Recommended for the {room.name.toLowerCase()}</h3><PlantGrid plants={pick(room.plants)} />
        </section>
      </>}
      {view === 'themes' && <section className="wrap mt-10">
        <div className="flex flex-wrap gap-2" role="group" aria-label="Choose a theme">{themes.map((t) => <button key={t.id} type="button" className="chip" aria-pressed={t.id === theme.id} onClick={() => { setPrefs({ ...prefs, theme: t.id }); navigate(`/style?theme=${t.id}`, true) }}>{t.name}</button>)}</div>
        <div key={theme.id} className="page mt-8 overflow-hidden rounded-[2.5rem] text-cream" style={{ background: '#183D2B' }}>
          <div className="grid lg:grid-cols-2"><Img photo={theme.photo} className="min-h-80" /><div className="p-8 md:p-14"><p className="text-xs font-bold uppercase tracking-[0.25em] text-sage">{theme.mood}</p><h2 className="mt-3 text-4xl md:text-5xl">{theme.name}</h2><p className="mt-4 leading-relaxed">{theme.description}</p><p className="mt-5"><strong>Planters:</strong> {theme.planters}</p><p><strong>Materials:</strong> {theme.materials}</p><div className="mt-6 inline-block rounded-2xl bg-cream p-4 text-ink"><Swatches colors={theme.palette} /></div><div><Link to={`/my-space?theme=${theme.id}`} className="btn btn-light mt-7">Use in My Space</Link></div></div></div>
        </div>
        <h3 className="mt-14 mb-8 text-3xl text-forest">Plants for this look</h3><PlantGrid plants={pick(theme.plants)} />
      </section>}
      {view === 'corner' && <section className="wrap mt-10"><CornerGenerator /></section>}
      {view === 'balcony' && <section className="wrap mt-10"><BalconyStudio /></section>}
    </>
  )
}
