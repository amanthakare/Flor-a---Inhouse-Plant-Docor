import { useState } from 'react'
import { Arrangement, type Slot } from '../../components/room-designer/Arrangement'
import { pots } from '../../components/room-designer/PlantArt'
import { PlantCard } from '../../components/plant-cards/PlantCard'
import { Empty, Select, Tabs } from '../../components/ui'
import { plants } from '../../data/plants'
import { themes } from '../../data/spaces'
import { balconyPlan, cornerPlants, type Care, type Zone } from '../../utils/design'
import { useStore } from '../../hooks/useStore'
import type { DesignItem } from '../../services/schema'
import type { Light, Size } from '../../types'

const themePot: Record<string, DesignItem['pot']> = { minimal: 'ceramic', tropical: 'charcoal', scandi: 'ceramic', japandi: 'stone', boho: 'basket', luxury: 'stone', rustic: 'terracotta', urban: 'charcoal' }
const themeOptions = themes.map((t) => [t.id, t.name] as [string, string])
const sizes: [Size, string][] = [['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]

export function CornerGenerator() {
  const [prefs] = useStore('prefs')
  const [size, setSize] = useState<Size>('medium')
  const [theme, setTheme] = useState(prefs.theme)
  const [care, setCare] = useState<Care>('low')
  const [light, setLight] = useState<Light>('medium')
  const t = themes.find((x) => x.id === theme) ?? themes[0]!
  const chosen = cornerPlants(plants.filter((p) => !prefs.petSafe || p.petSafe), size, light, care, t.plants)
  const pos = [[30, 92], [58, 94], [76, 90], [48, 98]]
  const where = ['at the back, in the deepest part of the corner', 'in front, offset to the right', 'at the open edge', 'low at the very front']
  const slots: Slot[] = chosen.map((plant, i) => ({ plant, x: pos[i]![0]!, y: pos[i]![1]!, size: i === 0 && size !== 'small' ? 'large' : i < 2 ? 'medium' : 'small', pot: themePot[t.id]!, where: where[i]! }))
  return (
    <div>
      <h2 className="text-4xl text-forest">Green Corner <em>Generator</em></h2>
      <div className="mt-6 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Select label="Corner size" value={size} onChange={(v) => setSize(v as Size)} options={[['small', 'Small (under 60 cm)'], ['medium', 'Medium (60–120 cm)'], ['large', 'Large (over 120 cm)']]} />
        <Select label="Aesthetic" value={theme} onChange={setTheme} options={themeOptions} />
        <Select label="Maintenance" value={care} onChange={(v) => setCare(v as Care)} options={[['low', 'Low effort'], ['any', 'Happy to fuss']]} />
        <Select label="Light in the corner" value={light} onChange={(v) => setLight(v as Light)} options={[['low', 'Low'], ['medium', 'Medium indirect'], ['bright', 'Bright']]} />
      </div>
      {chosen.length ? <>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.3fr_1fr]">
          <Arrangement slots={slots} label="Corner layout" />
          <div><p className="eyebrow">Placement</p><ol className="mt-3 list-decimal space-y-2 pl-5">{slots.map((s) => <li key={s.plant.slug}><strong>{s.plant.name}</strong> {s.where}.</li>)}</ol><p className="mt-5"><strong>Planters:</strong> {t.planters} (sketched as {pots[themePot[t.id]!].label.toLowerCase()}).</p><p className="mt-2"><strong>Materials:</strong> {t.materials}</p>{chosen.length < (size === 'small' ? 2 : size === 'medium' ? 3 : 4) && <p className="mt-3 text-sm">Fewer plants are shown because no larger fully compatible group meets these choices.</p>}</div>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">{chosen.map((p) => <PlantCard key={p.slug} plant={p} />)}</div>
      </> : <div className="mt-8"><Empty title="No compatible match">Try brighter light or more maintenance.</Empty></div>}
    </div>
  )
}

export function BalconyStudio() {
  const [prefs] = useStore('prefs')
  const [size, setSize] = useState<Size>('medium')
  const [theme, setTheme] = useState('rustic')
  const [zones, setZones] = useState<Zone[]>(['floor', 'railing', 'shelf'])
  const t = themes.find((x) => x.id === theme) ?? themes[0]!
  const plan = balconyPlan(plants.filter((p) => !prefs.petSafe || p.petSafe), size, zones, t.plants)
  const count: Record<Zone, number> = { floor: 0, hanging: 0, railing: 0, shelf: 0 }
  const slots: Slot[] = plan.map(({ zone, plant }) => {
    const n = count[zone]++
    const [x, y] = zone === 'floor' ? [[12, 94], [88, 94], [28, 96]][n % 3]! : zone === 'hanging' ? [[22, 30], [76, 28], [50, 26]][n % 3]! : zone === 'railing' ? [[42, 49], [60, 49], [74, 49]][n % 3]! : [[56, 90], [68, 78], [42, 90]][n % 3]!
    return { plant, x: x!, y: y!, size: zone === 'floor' ? 'large' : 'small', pot: themePot[t.id]!, where: zone === 'floor' ? 'on the floor' : zone === 'hanging' ? 'hanging' : zone === 'railing' ? 'at the railing' : 'on the shelf stand' }
  })
  return (
    <div>
      <h2 className="text-4xl text-forest">Balcony <em>Transformation Studio</em></h2>
      <p className="mt-2 max-w-xl text-ink/70">Plans assume a bright balcony. Check your building’s weight and fixing rules, and shelter tender plants in cold weather.</p>
      <div className="mt-6 grid gap-5 md:grid-cols-2">
        <div><p className="mb-2 text-xs font-bold">Balcony size</p><Tabs label="Balcony size" value={size} options={sizes} onChange={setSize} /></div>
        <Select label="Design theme" value={theme} onChange={setTheme} options={themeOptions} />
      </div>
      <fieldset className="mt-5"><legend className="mb-2 text-xs font-bold">Arrangements</legend><div className="flex flex-wrap gap-2">{(['floor', 'hanging', 'railing', 'shelf'] as Zone[]).map((z) => <button key={z} type="button" className="chip capitalize" aria-pressed={zones.includes(z)} onClick={() => setZones((a) => a.includes(z) ? a.filter((x) => x !== z) : [...a, z])}>{z}</button>)}</div></fieldset>
      {slots.length ? <>
        <div className="mt-8 grid gap-8 lg:grid-cols-[1.4fr_1fr]">
          <Arrangement rail slots={slots} label="Balcony layout" />
          <div><p className="eyebrow">Planting plan</p><ol className="mt-3 list-decimal space-y-2 pl-5">{slots.map((s, i) => <li key={i}><strong>{s.plant.name}</strong> {s.where}</li>)}</ol><p className="mt-5"><strong>Planters:</strong> {t.planters}</p><p className="mt-2">{t.description}</p></div>
        </div>
        <div className="mt-10 grid grid-cols-2 gap-6 lg:grid-cols-4">{[...new Map(plan.map((x) => [x.plant.slug, x.plant])).values()].map((p) => <PlantCard key={p.slug} plant={p} />)}</div>
      </> : <div className="mt-8"><Empty title="Choose at least one arrangement">Select floor, hanging, railing or shelf above.</Empty></div>}
    </div>
  )
}
