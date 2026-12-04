import { useEffect, useState } from 'react'
import { LuCheck, LuBell, LuPlus } from 'react-icons/lu'
import { Empty, PageHead, Select, Tabs } from '../../components/ui'
import { useToday } from '../../components/ui/useToday'
import { useStore } from '../../hooks/useStore'
import { navigate, useLocation, Link } from '../../components/navigation/router'
import { allTasks, completeTask, taskLabel, type Task } from '../../utils/care'
import { plantBySlug, plants } from '../../data/plants'
import { problems, seasonFor, seasons } from '../../data/editorial'
import { formatDate } from '../../utils/dates'
import { uid } from '../../services/storage'
import { newPlant } from './newPlant'
import { PlantEditor } from './PlantEditor'
import Journal from './Journal'

export default function PlantCare() {
  const { query } = useLocation()
  const tab = query.get('tab') === 'journal' ? 'journal' : 'care'
  return (
    <>
      <PageHead eyebrow="Plant assistant" title={tab === 'journal' ? 'My botanical' : 'Care, on'} accent={tab === 'journal' ? 'journal' : 'your schedule'}>Dates are calculated from what you record. Everything is stored only in this browser.</PageHead>
      <div className="wrap"><Tabs label="Care section" value={tab} options={[['care', 'Care dashboard'], ['journal', 'Botanical Journal']]} onChange={(v) => navigate(v === 'journal' ? '/care?tab=journal' : '/care', true)} /><div className="mt-8">{tab === 'journal' ? <Journal /> : <Dashboard />}</div></div>
    </>
  )
}
function Dashboard() {
  const today = useToday()
  const [mine, setMine] = useStore('myPlants')
  const [prefs, setPrefs] = useStore('prefs')
  const [slug, setSlug] = useState(plants[0]!.slug)
  const [note, setNote] = useState('')
  const tasks = allTasks(mine, today)
  const overdue = tasks.filter((t) => t.inDays < 0), due = tasks.filter((t) => t.inDays === 0), upcoming = tasks.filter((t) => t.inDays > 0 && t.inDays <= 30)
  const season = seasons[seasonFor(new Date(), prefs.southern)]
  const supported = typeof Notification !== 'undefined'
  const enabled = supported && prefs.notify && Notification.permission === 'granted'
  const pending = overdue.length + due.length
  useEffect(() => {
    if (!enabled || !pending) return
    const key = 'verdant:notified'
    try { if (sessionStorage.getItem(key) === today) return; new Notification('VERDANT care reminder', { body: `${pending} plant care task${pending > 1 ? 's are' : ' is'} due.` }); sessionStorage.setItem(key, today) } catch { /* some mobile browsers only allow notifications from a service worker */ }
  }, [enabled, pending, today])
  const toggleNotify = async () => {
    if (enabled) { setPrefs({ ...prefs, notify: false }); return setNote('Browser notifications turned off.') }
    const result = await Notification.requestPermission()
    setPrefs({ ...prefs, notify: result === 'granted' })
    setNote(result === 'granted' ? 'Enabled. Alerts appear only while VERDANT is open.' : 'Permission was not granted. In-app reminders still work.')
  }
  const done = (t: Task) => { setMine((a) => a.map((p) => p.id === t.plantId ? completeTask(p, t.kind, today, uid()) : p)); setNote(`${taskLabel[t.kind]} recorded for ${t.plantName}.`) }
  const group = (title: string, list: Task[], empty: string, tone: string) => (
    <section aria-label={title} className={`rounded-3xl p-5 ${tone}`}><h2 className="text-2xl">{title} <span className="font-sans text-base">({list.length})</span></h2>
      {list.length ? <ul className="mt-3 divide-y divide-current/15">{list.map((t) => <li key={t.plantId + t.kind} className="flex items-center justify-between gap-3 py-3"><div className="min-w-0"><p className="font-bold">{taskLabel[t.kind]} · {t.plantName}</p><p className="text-xs">{formatDate(t.due)} · {t.inDays < 0 ? `${-t.inDays} day${t.inDays === -1 ? '' : 's'} overdue` : t.inDays === 0 ? 'today' : `in ${t.inDays} day${t.inDays === 1 ? '' : 's'}`}</p></div><button type="button" className="btn btn-light shrink-0 !border-current" aria-label={`Mark ${taskLabel[t.kind]} done for ${t.plantName}`} onClick={() => done(t)}><LuCheck aria-hidden />Done</button></li>)}</ul> : <p className="mt-3 text-sm">{empty}</p>}
    </section>
  )
  return (
    <>
      <dl className="grid grid-cols-3 gap-3 text-center">{[['Plants', mine.length], ['Due or overdue', pending], ['Next 30 days', upcoming.length]].map(([k, v]) => <div key={k} className="arch bg-beige px-2 pb-4 pt-8"><dd className="font-display text-4xl text-forest md:text-6xl">{v}</dd><dt className="text-xs font-bold">{k}</dt></div>)}</dl>
      <div className="mt-5 flex flex-wrap items-center gap-3">{supported && <button type="button" className="btn btn-ghost" onClick={() => void toggleNotify()}><LuBell aria-hidden />{enabled ? 'Turn off browser alerts' : 'Enable browser alerts (optional)'}</button>}<p className="text-xs text-ink/70">In-app reminders are the reliable default. There are no background reminders when this site is closed.</p></div>
      <p role="status" className="min-h-6 py-2 text-sm font-semibold text-forest">{note}</p>
      <div className="grid gap-5 lg:grid-cols-3">{group('Overdue', overdue, 'Nothing overdue.', 'bg-earth text-white [&_.btn]:text-ink')}{group('Today', due, 'Nothing due today.', 'bg-forest text-cream [&_.btn]:text-forest')}{group('Upcoming', upcoming, 'Nothing in the next 30 days.', 'bg-beige')}</div>
      <section className="mt-16"><h2 className="text-3xl text-forest">My Plants</h2>
        <div className="mt-4 flex flex-wrap items-end gap-3"><div className="min-w-56 flex-1"><Select label="Add a plant from the library" value={slug} onChange={setSlug} options={plants.map((p) => [p.slug, p.name])} /></div><button type="button" className="btn" onClick={() => { setMine((a) => [newPlant(plantBySlug(slug)!), ...a]); setNote(`${plantBySlug(slug)!.name} added to My Plants.`) }}><LuPlus aria-hidden />Add plant</button></div>
        <div className="mt-5 space-y-3">{mine.length ? mine.map((p) => <PlantEditor key={p.id + JSON.stringify(p.last)} plant={p} today={today} />) : <Empty title="No plants yet">Add one above or from the <Link to="/plants" className="underline">library</Link>.</Empty>}</div>
      </section>
      <section className="mt-16 grid gap-10 lg:grid-cols-2">
        <div className="rounded-3xl bg-deep p-7 text-cream"><h2 className="text-3xl">{season.label} care</h2><ul className="mt-4 list-disc space-y-2 pl-5">{season.tasks.map((t) => <li key={t}>{t}</li>)}</ul></div>
        <div><h2 className="text-3xl text-forest">Common problems</h2><div className="mt-3 divide-y divide-ink/15">{problems.map(([q, a]) => <details key={q} className="py-3"><summary className="font-bold">{q}</summary><p className="mt-2">{a}</p></details>)}</div></div>
      </section>
    </>
  )
}
