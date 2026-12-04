import { LuArrowRight } from 'react-icons/lu'
import { Link } from '../../components/navigation/router'
import { Img, Reveal } from '../../components/ui'
import { PlantGrid } from '../../components/plant-cards/PlantCard'
import { pick } from '../../data/plants'
import { collections, inspirations, seasonFor, seasons } from '../../data/editorial'
import { themes } from '../../data/spaces'
import { img } from '../../data/images'
import { useStore } from '../../hooks/useStore'

export default function Home() {
  const [prefs, setPrefs] = useStore('prefs')
  const season = seasons[seasonFor(new Date(), prefs.southern)]
  return (
    <>
      <section className="relative isolate flex min-h-[calc(100svh-4.5rem)] items-end overflow-hidden bg-forest">
        <Img photo={img.jungleRoom} eager label={false} className="!absolute inset-0 -z-20" />
        <div className="absolute inset-0 -z-10 bg-linear-to-t from-forest via-forest/65 to-forest/20" />
        <div className="sunlight absolute inset-0 -z-10 opacity-50" />
        {[12, 31, 58, 74, 88].map((x, n) => <span key={x} aria-hidden className="pollen" style={{ left: `${x}%`, top: `${25 + n * 9}%`, animationDelay: `${n * -2}s` }} />)}
        <div className="wrap pb-14 pt-24 text-cream md:pb-24">
          <p className="text-xs font-bold uppercase tracking-[0.3em] text-sage">A botanical styling studio</p>
          <h1 className="mt-4 text-[clamp(3.2rem,11vw,9rem)] leading-[0.95]">Bring Nature <em className="font-normal text-sage">Home.</em></h1>
          <p className="mt-6 max-w-xl text-lg leading-relaxed text-cream/90">Discover plants that suit your light, compose rooms around them, and care for each one with a schedule that remembers.</p>
          <div className="mt-8 flex flex-wrap gap-3"><Link to="/plants" className="btn btn-light">Explore Plants <LuArrowRight aria-hidden /></Link><Link to="/my-space" className="btn !border-cream !bg-transparent">Design Your Space</Link></div>
        </div>
      </section>
      <section className="wrap py-20">
        <div className="mb-10 flex flex-wrap items-end justify-between gap-4"><div><p className="eyebrow">Featured plants</p><h2 className="mt-2 text-4xl text-forest md:text-5xl">Living <em>sculpture</em></h2></div><Link to="/plants" className="btn btn-ghost">View the library</Link></div>
        <PlantGrid plants={pick(['monstera-deliciosa', 'fiddle-leaf-fig', 'snake-plant', 'areca-palm'])} />
      </section>
      <section className="bg-beige py-20">
        <div className="wrap grid items-center gap-12 lg:grid-cols-[1.1fr_1fr]">
          <Reveal><div className="relative pb-14 pr-10"><Img photo={img.chairRoom} className="aspect-[4/5] rounded-t-[14rem] rounded-b-3xl" /><Img photo={img.dewLeaf} className="organic !absolute bottom-0 right-0 aspect-square w-2/5 border-8 border-beige" /></div></Reveal>
          <Reveal><p className="eyebrow">Editorial</p><h2 className="mt-3 text-4xl leading-tight text-forest md:text-6xl">A Little Green Changes <em>Everything.</em></h2><p className="mt-6 leading-relaxed text-ink/80">A single leaf shadow on a plaster wall. A vine finding its way down a bookshelf. Plants add movement, scale and a slower sense of time to rooms that otherwise stay the same.</p><p className="mt-4 leading-relaxed text-ink/80">Begin with the light you have, choose one anchor, then build around it in odd numbers and uneven heights.</p><Link to="/find" className="btn mt-8">Find my perfect plant</Link></Reveal>
        </div>
      </section>
      <section className="wrap py-20">
        <p className="eyebrow">Trending interior styling</p><h2 className="mt-2 mb-10 text-4xl text-forest md:text-5xl">Rooms with a point of view</h2>
        <div className="grid gap-6 md:grid-cols-12">{[themes[3]!, themes[1]!, themes[5]!].map((t, n) => <Link key={t.id} to={`/style?theme=${t.id}`} className={`group ${['md:col-span-5', 'md:col-span-4 md:mt-20', 'md:col-span-3 md:mt-8'][n]}`}><Img photo={t.photo} className="aspect-[3/4] rounded-3xl" /><h3 className="mt-4 text-2xl text-forest group-hover:text-earth">{t.name}</h3><p className="text-sm text-ink/70">{t.description}</p></Link>)}</div>
        <div className="mt-12 flex gap-5 overflow-x-auto pb-3">{inspirations.slice(2, 8).map((i) => <Link key={i.id} to={`/inspiration?q=${encodeURIComponent(i.title)}`} className="w-56 shrink-0"><Img photo={i.photo} className="aspect-square rounded-2xl" /><p className="mt-2 font-display italic">{i.title}</p></Link>)}</div>
      </section>
      <section className="bg-deep py-20 text-cream">
        <div className="wrap grid gap-10 lg:grid-cols-2">
          <div><p className="text-xs font-bold uppercase tracking-[0.25em] text-sage">Seasonal · {season.label}</p><h2 className="mt-3 text-4xl md:text-5xl">{season.headline}</h2><p className="mt-4 text-cream/85">{season.style}</p><ul className="mt-6 space-y-2 border-l border-sage/50 pl-5">{season.tasks.map((t) => <li key={t}>{t}</li>)}</ul>
            <label className="mt-6 flex items-center gap-3 text-sm"><input type="checkbox" className="h-5 w-5 accent-sage" checked={prefs.southern} onChange={(e) => setPrefs({ ...prefs, southern: e.target.checked })} />I live in the southern hemisphere</label></div>
          <div className="grid grid-cols-3 gap-3 self-center">{pick(season.plants).map((p) => <Link key={p.slug} to={`/plants/${p.slug}`}><Img photo={p.photo} label={false} className="arch aspect-[2/3]" /><p className="mt-2 text-sm">{p.name}</p></Link>)}</div>
        </div>
      </section>
      <section className="wrap pt-20">
        <p className="eyebrow">Popular collections</p><h2 className="mt-2 mb-8 text-4xl text-forest md:text-5xl">Curated for how you live</h2>
        <ul className="divide-y divide-ink/15 border-y border-ink/15">{collections.slice(0, 4).map((c, n) => <li key={c.id}><Link to={`/collections?c=${c.id}`} className="group flex items-center gap-5 py-5"><span className="font-display italic text-earth">0{n + 1}</span><Img photo={c.photo} label={false} className="organic h-20 w-20 shrink-0" /><span className="min-w-0 flex-1 font-display text-xl text-forest group-hover:text-earth md:text-3xl">{c.title}</span><LuArrowRight aria-hidden className="shrink-0" /></Link></li>)}</ul>
      </section>
    </>
  )
}
