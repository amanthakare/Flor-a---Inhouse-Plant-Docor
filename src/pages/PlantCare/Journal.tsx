import { useState, type FormEvent } from 'react'
import { LuTrash2 } from 'react-icons/lu'
import { Empty, Select } from '../../components/ui'
import { useStore } from '../../hooks/useStore'
import { journalSchema, type JournalEntry } from '../../services/schema'
import { readPhoto } from '../../services/image'
import { uid } from '../../services/storage'
import { formatDate, todayISO } from '../../utils/dates'

export default function Journal() {
  const [entries, setEntries] = useStore('journal')
  const [mine] = useStore('myPlants')
  const [photo, setPhoto] = useState<string>()
  const [error, setError] = useState('')
  const [filter, setFilter] = useState('')
  const submit = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault()
    const form = e.currentTarget, f = new FormData(form)
    const height = String(f.get('height') ?? '')
    const r = journalSchema.safeParse({ id: uid(), date: f.get('date'), plantId: f.get('plant'), type: f.get('type'), title: String(f.get('title')).trim(), text: String(f.get('text')).trim(), ...(height ? { heightCm: Number(height) } : {}), ...(photo ? { photo } : {}) })
    if (!r.success || !r.data.title) return setError('Please add a date and a title.')
    if (!setEntries((a) => [r.data, ...a])) return setError('Could not save: browser storage is full or blocked.')
    form.reset(); setPhoto(undefined); setError('')
  }
  const history = mine.filter((p) => !filter || p.id === filter).flatMap((p) => p.log.map((l) => ({ ...l, name: p.nickname }))).sort((a, b) => b.date.localeCompare(a.date))
  const shown = entries.filter((x) => !filter || x.plantId === filter).sort((a, b) => b.date.localeCompare(a.date))
  const name = (x: JournalEntry) => mine.find((p) => p.id === x.plantId)?.nickname ?? 'General'
  const options: [string, string][] = mine.map((p) => [p.id, p.nickname])
  return (
    <div className="grid gap-10 lg:grid-cols-[minmax(0,1fr)_minmax(0,1.5fr)]">
      <form onSubmit={submit} className="space-y-4 self-start rounded-3xl bg-beige p-6" aria-label="New journal entry">
        <h2 className="text-3xl text-forest">New entry</h2>
        <label className="field">Title<input name="title" className="input" maxLength={80} required /></label>
        <div className="grid grid-cols-2 gap-3"><label className="field">Date<input name="date" type="date" className="input" defaultValue={todayISO()} required /></label>
          <label className="field">Type<select name="type" className="input"><option value="growth">Growth update</option><option value="note">Note</option><option value="observation">Observation</option><option value="milestone">Important date</option></select></label></div>
        <label className="field">Plant<select name="plant" className="input"><option value="">General</option>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
        <label className="field">Height in cm (optional)<input name="height" type="number" min={0} max={1000} step="0.5" className="input" /></label>
        <label className="field">Observations<textarea name="text" rows={4} className="input" maxLength={2000} /></label>
        <label className="field">Photograph (optional)<input type="file" accept="image/jpeg,image/png,image/webp" className="input" onChange={(e) => { const file = e.target.files?.[0]; if (!file) return setPhoto(undefined); readPhoto(file, 800).then((p) => { setPhoto(p); setError('') }, (x: Error) => setError(x.message)) }} /></label>
        {photo && <img src={photo} alt="Preview of your photograph" className="max-h-48 rounded-2xl" />}
        {error && <p role="alert" className="text-sm font-semibold text-earth">{error}</p>}
        <button className="btn w-full">Add to journal</button>
      </form>
      <div className="min-w-0">
        <Select label="Show entries for" value={filter} onChange={setFilter} options={[['', 'Everything'], ...options]} />
        <div className="mt-6 space-y-5">{shown.length ? shown.map((x) => <article key={x.id} className="border-l-2 border-sage pl-5"><p className="eyebrow">{formatDate(x.date)} · {x.type} · {name(x)}</p><div className="flex items-start justify-between gap-3"><h3 className="mt-1 text-2xl text-forest break-words">{x.title}</h3><button type="button" aria-label={`Delete entry ${x.title}`} className="grid h-11 w-11 shrink-0 place-items-center" onClick={() => { if (confirm('Delete this entry?')) setEntries((a) => a.filter((y) => y.id !== x.id)) }}><LuTrash2 aria-hidden /></button></div>{x.heightCm !== undefined && <p className="text-sm font-bold">Height: {x.heightCm} cm</p>}<p className="whitespace-pre-wrap break-words">{x.text}</p>{x.photo && <img src={x.photo} alt={x.title} className="mt-3 max-h-80 rounded-2xl" />}</article>) : <Empty title="Your journal is waiting">Record the first new leaf.</Empty>}</div>
        <h3 className="mt-12 text-2xl text-forest">Care history</h3>
        {history.length ? <ul className="mt-3 divide-y divide-ink/10">{history.slice(0, 30).map((h) => <li key={h.id} className="flex justify-between gap-4 py-2 text-sm"><span>{h.name}: {h.text}</span><span className="shrink-0">{formatDate(h.date)}</span></li>)}</ul> : <p className="mt-2 text-sm text-ink/70">Completed care tasks appear here.</p>}
      </div>
    </div>
  )
}
