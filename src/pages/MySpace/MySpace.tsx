import { useRef, useState, type KeyboardEvent, type PointerEvent } from 'react'
import { LuTrash2, LuUpload, LuSave, LuPlus } from 'react-icons/lu'
import { Empty, Img, PageHead, Select } from '../../components/ui'
import { PlantArt, pots } from '../../components/room-designer/PlantArt'
import { sizeWidth } from '../../components/room-designer/Arrangement'
import { pick, plantBySlug, plants } from '../../data/plants'
import { spaces, themes } from '../../data/spaces'
import { useStore, useToggle } from '../../hooks/useStore'
import { useLocation } from '../../components/navigation/router'
import { readPhoto } from '../../services/image'
import { uid } from '../../services/storage'
import type { Design, DesignItem } from '../../services/schema'
import { formatDate, todayISO } from '../../utils/dates'
import type { Size } from '../../types'

const clamp = (n: number) => Math.min(98, Math.max(2, n))
export default function MySpace() {
  const { query } = useLocation()
  const [prefs, setPrefs] = useStore('prefs')
  const [designs, setDesigns] = useStore('designs')
  const favs = useToggle('favourites').ids
  const blank = (): Design => ({ id: uid(), name: '', room: query.get('room') ?? prefs.room, theme: query.get('theme') ?? prefs.theme, items: [], saved: todayISO() })
  const [d, setD] = useState<Design>(blank)
  const [sel, setSel] = useState<string | null>(null)
  const [add, setAdd] = useState(plants[0]!.slug)
  const [message, setMessage] = useState('')
  const [error, setError] = useState('')
  const canvas = useRef<HTMLDivElement>(null)
  const drag = useRef<string | null>(null)
  const room = spaces.find((s) => s.id === d.room) ?? spaces[0]!
  const theme = themes.find((t) => t.id === d.theme) ?? themes[0]!
  const item = d.items.find((i) => i.id === sel)
  const patch = (id: string, p: Partial<DesignItem>) => setD((x) => ({ ...x, items: x.items.map((i) => i.id === id ? { ...i, ...p } : i) }))
  const place = (slug: string) => {
    const n = d.items.length, id = uid()
    setD((x) => ({ ...x, items: [...x.items, { id, slug, x: 18 + (n * 23) % 68, y: 94 - (n % 3) * 4, size: plantBySlug(slug)!.size, pot: 'terracotta' }] }))
    setSel(id); setMessage('')
  }
  const remove = (id: string) => { setD((x) => ({ ...x, items: x.items.filter((i) => i.id !== id) })); setSel(null) }
  const move = (e: PointerEvent) => {
    if (!drag.current) return
    const r = canvas.current!.getBoundingClientRect()
    patch(drag.current, { x: clamp((e.clientX - r.left) / r.width * 100), y: clamp((e.clientY - r.top) / r.height * 100 + 6) })
  }
  const keys = (e: KeyboardEvent, i: DesignItem) => {
    const step = e.shiftKey ? 8 : 2
    const delta: Record<string, [number, number]> = { ArrowLeft: [-step, 0], ArrowRight: [step, 0], ArrowUp: [0, -step], ArrowDown: [0, step] }
    if (delta[e.key]) { e.preventDefault(); patch(i.id, { x: clamp(i.x + delta[e.key]![0]), y: clamp(i.y + delta[e.key]![1]) }) }
    if (e.key === 'Delete' || e.key === 'Backspace') { e.preventDefault(); remove(i.id) }
  }
  const upload = async (file?: File) => {
    if (!file) return
    setError('')
    try { const photo = await readPhoto(file); setD((x) => ({ ...x, photo })) } catch (e) { setError((e as Error).message) }
  }
  const save = () => {
    const name = d.name.trim() || `${room.name} · ${theme.name}`
    const next = { ...d, name, saved: todayISO() }
    const ok = setDesigns((a) => [next, ...a.filter((x) => x.id !== d.id)])
    if (ok) { setD(next); setMessage(`Saved “${name}”.`); setError('') } else { setMessage(''); setError('Could not save: browser storage is full or blocked. Delete an older design or remove the photo.') }
  }
  const suggestions = [...new Set([...theme.plants, ...room.plants])]
  return (
    <>
      <PageHead eyebrow="Personal botanical designer" title="My" accent="space">Pick a room and a mood, then drag plants into place. Use a sample photograph or your own.</PageHead>
      <div className="wrap grid gap-8 lg:grid-cols-[minmax(0,1.7fr)_minmax(0,1fr)]">
        <div className="min-w-0">
          <div className="grid gap-3 sm:grid-cols-2">
            <Select label="Room type" value={room.id} onChange={(v) => { setD((x) => ({ ...x, room: v })); setPrefs({ ...prefs, room: v }) }} options={spaces.map((s) => [s.id, s.name])} />
            <Select label="Design theme" value={theme.id} onChange={(v) => { setD((x) => ({ ...x, theme: v })); setPrefs({ ...prefs, theme: v }) }} options={themes.map((t) => [t.id, t.name])} />
          </div>
          <div ref={canvas} data-testid="canvas" onPointerMove={move} onPointerUp={() => drag.current = null} onPointerCancel={() => drag.current = null} className="relative mt-4 aspect-[4/3] w-full overflow-hidden rounded-3xl bg-beige">
            {d.photo ? <img src={d.photo} alt="Your uploaded room" className="absolute inset-0 h-full w-full object-cover" /> : <Img photo={room.photo} label={false} className="!absolute inset-0" />}
            <div className="pointer-events-none absolute inset-0 opacity-15" style={{ background: theme.palette[0] }} />
            {d.items.map((i) => { const p = plantBySlug(i.slug); return p && <button key={i.id} type="button" aria-pressed={sel === i.id} aria-label={`${p.name}, ${i.size}, ${pots[i.pot].label} pot. Arrow keys move, Delete removes.`}
              onClick={() => setSel(i.id)} onKeyDown={(e) => keys(e, i)} onPointerDown={(e) => { drag.current = i.id; setSel(i.id); canvas.current!.setPointerCapture(e.pointerId) }}
              className={`absolute -translate-x-1/2 -translate-y-full cursor-grab touch-none rounded-xl ${sel === i.id ? 'outline-2 outline-dashed outline-cream' : ''}`} style={{ left: `${i.x}%`, top: `${i.y}%`, width: `${sizeWidth[i.size]}%`, zIndex: Math.round(i.y) }}><PlantArt form={p.form} pot={i.pot} className="pointer-events-none w-full drop-shadow-lg" /></button> })}
            {!d.items.length && <p className="absolute inset-x-4 top-4 rounded-2xl bg-cream/95 p-3 text-center text-sm font-semibold">Add a plant to begin your arrangement.</p>}
          </div>
          <div className="mt-3 flex flex-wrap items-center gap-3">
            <label className="btn btn-ghost cursor-pointer focus-within:outline-3 focus-within:outline-earth"><LuUpload aria-hidden />Upload your room<input type="file" accept="image/jpeg,image/png,image/webp" className="sr-only" onChange={(e) => { void upload(e.target.files?.[0]); e.target.value = '' }} /></label>
            {d.photo && <button type="button" className="text-sm underline" onClick={() => setD(({ photo: _, ...x }) => x)}>Use sample room</button>}
            <span className="text-xs text-ink/70">Your photo stays in this browser.</span>
          </div>
          {error && <p role="alert" className="mt-3 rounded-xl bg-earth px-4 py-3 text-sm text-white">{error}</p>}
          <div className="mt-6 rounded-3xl bg-beige p-5">
            <p className="eyebrow">Manual styling guide</p>
            <p className="mt-2 text-sm">These are curated suggestions for your chosen room and theme. No AI analyses your photo.</p>
            <ul className="mt-3 list-disc space-y-1 pl-5 text-sm"><li>{room.placement}</li><li>{room.lighting}</li><li>Try {theme.planters.toLowerCase()} with {theme.materials.toLowerCase()}.</li></ul>
          </div>
        </div>
        <aside className="min-w-0 space-y-6">
          <div>
            <Select label="Add a plant" value={add} onChange={setAdd} options={[...plants].sort((a, b) => Number(favs.includes(b.slug)) - Number(favs.includes(a.slug))).map((p) => [p.slug, `${favs.includes(p.slug) ? '♥ ' : ''}${p.name}`])} />
            <button type="button" className="btn mt-3 w-full" onClick={() => place(add)}><LuPlus aria-hidden />Place plant</button>
            <p className="mt-4 text-xs font-bold">Suggested for this room and theme</p>
            <div className="mt-2 flex flex-wrap gap-2">{pick(suggestions).map((p) => <button key={p.slug} type="button" className="chip" onClick={() => place(p.slug)}>+ {p.name}</button>)}</div>
          </div>
          {item ? <fieldset className="space-y-3 rounded-3xl border border-ink/15 p-5"><legend className="px-2 font-display text-lg text-forest">{plantBySlug(item.slug)?.name}</legend>
            <Select label="Plant size" value={item.size} onChange={(v) => patch(item.id, { size: v as Size })} options={[['small', 'Small'], ['medium', 'Medium'], ['large', 'Large']]} />
            <Select label="Pot style" value={item.pot} onChange={(v) => patch(item.id, { pot: v as DesignItem['pot'] })} options={Object.entries(pots).map(([k, v]) => [k, v.label])} />
            <label className="field">Horizontal position<input type="range" min={2} max={98} value={item.x} onChange={(e) => patch(item.id, { x: +e.target.value })} /></label>
            <label className="field">Depth / height<input type="range" min={20} max={98} value={item.y} onChange={(e) => patch(item.id, { y: +e.target.value })} /></label>
            <button type="button" className="btn btn-ghost w-full" onClick={() => remove(item.id)}><LuTrash2 aria-hidden />Remove plant</button>
          </fieldset> : <p className="text-sm text-ink/70">Select a plant in the preview to change its size, pot and position.</p>}
          <div className="space-y-3 border-t border-ink/15 pt-5">
            <label className="field">Design name<input className="input" value={d.name} maxLength={60} placeholder={`${room.name} · ${theme.name}`} onChange={(e) => setD((x) => ({ ...x, name: e.target.value }))} /></label>
            <button type="button" className="btn w-full" disabled={!d.items.length} onClick={save}><LuSave aria-hidden />Save design</button>
            <button type="button" className="w-full text-sm underline" onClick={() => { setD(blank()); setSel(null); setMessage('') }}>Start a new design</button>
            <p role="status" className="text-sm font-semibold text-forest">{message}</p>
          </div>
        </aside>
      </div>
      <section className="wrap mt-20"><h2 className="mb-6 text-3xl text-forest">Saved designs</h2>
        {designs.length ? <ul className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">{designs.map((s) => <li key={s.id} className="rounded-3xl bg-beige p-5"><h3 className="text-xl text-forest break-words">{s.name}</h3><p className="text-sm">{s.items.length} {s.items.length === 1 ? 'plant' : 'plants'} · {formatDate(s.saved)}{s.photo && ' · your photo'}</p><div className="mt-4 flex gap-3"><button type="button" className="btn" aria-label={`Open ${s.name}`} onClick={() => { setD(s); setSel(null); setMessage(`Opened “${s.name}”.`); window.scrollTo({ top: 0 }) }}>Open</button><button type="button" className="btn btn-ghost" aria-label={`Delete ${s.name}`} onClick={() => { if (confirm(`Delete “${s.name}”?`)) setDesigns((a) => a.filter((x) => x.id !== s.id)) }}><LuTrash2 aria-hidden />Delete</button></div></li>)}</ul>
          : <Empty title="Nothing saved yet">Arrange a few plants and save your first design.</Empty>}
      </section>
    </>
  )
}
