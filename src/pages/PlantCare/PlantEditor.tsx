import { useState, type FormEvent } from 'react'
import { LuTrash2 } from 'react-icons/lu'
import { Img, Select } from '../../components/ui'
import { Link } from '../../components/navigation/router'
import { useStore } from '../../hooks/useStore'
import { myPlantSchema, type MyPlant } from '../../services/schema'
import { uid } from '../../services/storage'
import { plantBySlug } from '../../data/plants'
import { formatDate } from '../../utils/dates'
import { tasksFor, taskLabel } from '../../utils/care'

export function PlantEditor({ plant, today }: { plant: MyPlant; today: string }) {
  const [, setMine] = useStore('myPlants')
  const [draft, setDraft] = useState(plant)
  const [msg, setMsg] = useState('')
  const [activity, setActivity] = useState('')
  const info = plantBySlug(plant.slug)
  const update = (p: Partial<MyPlant>) => { setDraft((d) => ({ ...d, ...p })); setMsg('') }
  const save = (e: FormEvent) => {
    e.preventDefault()
    const next = { ...draft, log: plant.log, nickname: draft.nickname.trim(), last: { ...plant.last, ...draft.last } }
    for (const k of ['water', 'fertilize', 'repot'] as const) if (!next.last[k]) delete next.last[k]
    const r = myPlantSchema.safeParse(next)
    if (!r.success) return setMsg('Check the name, dates and whole-day intervals (0–3650).')
    setMsg(setMine((a) => a.map((x) => x.id === plant.id ? r.data : x)) ? 'Changes saved.' : 'Could not save.')
  }
  const record = () => { if (!activity.trim()) return; setMine((a) => a.map((x) => x.id === plant.id ? { ...x, log: [{ id: uid(), date: today, text: activity.trim() }, ...x.log] } : x)); setActivity('') }
  return (
    <details className="group rounded-3xl border border-ink/15 bg-white/60">
      <summary className="flex items-center gap-4 p-4">{info && <Img photo={info.photo} label={false} className="organic h-16 w-16 shrink-0" />}<span className="min-w-0 flex-1"><span className="block truncate font-display text-xl text-forest">{plant.nickname}</span><span className="text-xs capitalize">{plant.health} · {tasksFor(plant, today).map((t) => `${taskLabel[t.kind]} ${formatDate(t.due)}`)[0] ?? 'No schedule'}</span></span><span className="text-sm underline">Manage</span></summary>
      <form onSubmit={save} className="grid gap-3 border-t border-ink/10 p-5 sm:grid-cols-2">
        <label className="field">Name<input className="input" value={draft.nickname} onChange={(e) => update({ nickname: e.target.value })} /></label>
        <label className="field">Purchase or adoption date<input type="date" className="input" required value={draft.adopted} onChange={(e) => update({ adopted: e.target.value })} /></label>
        <Select label="Sunlight where it lives" value={draft.light} onChange={(v) => update({ light: v as MyPlant['light'] })} options={[['low', 'Low'], ['medium', 'Medium indirect'], ['bright', 'Bright']]} />
        <Select label="Plant health" value={draft.health} onChange={(v) => update({ health: v as MyPlant['health'] })} options={[['thriving', 'Thriving'], ['steady', 'Steady'], ['struggling', 'Struggling']]} />
        {(['water', 'fertilize', 'repot'] as const).map((k) => <div key={k} className="grid grid-cols-2 gap-3 sm:col-span-2">
          <label className="field">{taskLabel[k]} every (days, 0 = off)<input type="number" min={0} max={3650} className="input" value={draft.every[k]} onChange={(e) => update({ every: { ...draft.every, [k]: Number(e.target.value) } })} /></label>
          <label className="field">Last done: {taskLabel[k].toLowerCase()}<input type="date" max={today} className="input" value={draft.last[k] ?? plant.last[k] ?? ''} onChange={(e) => update({ last: { ...draft.last, [k]: e.target.value || undefined } })} /></label>
        </div>)}
        {info && !info.light.includes(draft.light) && <p className="text-sm font-semibold text-earth sm:col-span-2">{info.name} prefers {info.light.join(' or ')} light.</p>}
        <label className="field sm:col-span-2">Personal notes<textarea rows={3} className="input" value={draft.notes} onChange={(e) => update({ notes: e.target.value })} /></label>
        <div className="flex flex-wrap items-center gap-3 sm:col-span-2"><button className="btn">Save changes</button>{info && <Link to={`/plants/${info.slug}`} className="btn btn-ghost">Care guide</Link>}<button type="button" className="btn btn-ghost" onClick={() => { if (confirm(`Remove ${plant.nickname} from My Plants?`)) setMine((a) => a.filter((x) => x.id !== plant.id)) }}><LuTrash2 aria-hidden />Remove</button><span role="status" className="text-sm">{msg}</span></div>
      </form>
      <div className="border-t border-ink/10 p-5"><div className="flex flex-wrap items-end gap-3"><label className="field flex-1">Record a care activity<input className="input" value={activity} placeholder="Misted, pruned, rotated…" onChange={(e) => setActivity(e.target.value)} /></label><button type="button" className="btn" onClick={record}>Record</button></div>
        <ul className="mt-3 space-y-1 text-sm">{plant.log.slice(0, 5).map((l) => <li key={l.id}>{formatDate(l.date)} · {l.text}</li>)}</ul></div>
    </details>
  )
}
