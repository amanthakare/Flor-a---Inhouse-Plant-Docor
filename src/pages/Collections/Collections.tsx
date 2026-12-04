import { LuArrowLeft } from 'react-icons/lu'
import { Img, PageHead, Reveal } from '../../components/ui'
import { PlantGrid } from '../../components/plant-cards/PlantCard'
import { collections } from '../../data/editorial'
import { pick } from '../../data/plants'
import { Link, useLocation } from '../../components/navigation/router'

export default function Collections() {
  const id = useLocation().query.get('c')
  const c = collections.find((x) => x.id === id)
  if (c) return (
    <article key={c.id} className="page">
      <div className="wrap pt-8"><Link to="/collections" className="inline-flex items-center gap-2 py-2 text-sm font-semibold"><LuArrowLeft aria-hidden />All collections</Link></div>
      <PageHead eyebrow={c.kicker} title={c.title}>{c.description}</PageHead>
      <div className="wrap"><Img photo={c.photo} eager className="aspect-[4/3] rounded-[3rem] md:aspect-[21/9]" /><p className="mx-auto my-14 max-w-2xl text-center font-display text-2xl italic text-earth md:text-3xl">{c.styling}</p><PlantGrid plants={pick(c.plants)} /></div>
    </article>
  )
  return (
    <>
      <PageHead eyebrow="Editorial collections" title="Botanical" accent="collections">Eight edits for different homes and habits.</PageHead>
      <div className="wrap space-y-20">{collections.map((x, n) => <Reveal key={x.id}><Link to={`/collections?c=${x.id}`} className="group grid items-center gap-6 md:grid-cols-12">
        <Img photo={x.photo} label={false} className={`aspect-[4/3] md:col-span-7 ${n % 2 ? 'rounded-[3rem] md:order-2' : 'rounded-t-[12rem] rounded-b-3xl'}`} />
        <div className="md:col-span-5"><p className="eyebrow">{x.kicker} · {x.plants.length} plants</p><h2 className="mt-3 text-3xl text-forest group-hover:text-earth md:text-5xl">{x.title}</h2><p className="mt-4">{x.description}</p><p className="mt-2 font-display italic">{x.styling}</p><span className="btn mt-6">Read the edit</span></div>
      </Link></Reveal>)}</div>
    </>
  )
}
