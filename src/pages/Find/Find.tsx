import { useState } from 'react'
import { Empty, PageHead } from '../../components/ui'
import { PlantCard } from '../../components/plant-cards/PlantCard'
import { plants } from '../../data/plants'
import { spaces } from '../../data/spaces'
import { recommend, type Answers } from '../../utils/recommend'

const steps: { key: keyof Answers; q: string; options: [string, string][] }[] = [
  { key: 'light', q: 'How much sunlight is available?', options: [['low', 'Low: far from windows'], ['medium', 'Medium: bright but indirect'], ['bright', 'Bright: sun for hours']] },
  { key: 'room', q: 'Which room is it for?', options: spaces.map((s) => [s.id, s.name]) },
  { key: 'space', q: 'How much space do you have?', options: [['small', 'A shelf or sill'], ['medium', 'A side table or stool'], ['large', 'Open floor']] },
  { key: 'maintenance', q: 'How often would you like to water?', options: [['low', 'Every couple of weeks'], ['medium', 'About weekly'], ['high', 'Often; I enjoy it']] },
  { key: 'experience', q: 'Your gardening experience?', options: [['new', 'Just starting'], ['some', 'Some experience'], ['expert', 'Confident']] },
  { key: 'petSafe', q: 'Do plants need to be pet safe?', options: [['yes', 'Yes, pets or little ones'], ['no', 'No requirement']] },
]
export default function Find() {
  const [step, setStep] = useState(0)
  const [a, setA] = useState<Record<string, string>>({})
  const s = steps[step]
  const results = s ? [] : recommend(plants, { ...(a as unknown as Answers), petSafe: a.petSafe === 'yes' }).slice(0, 6)
  return (
    <>
      <PageHead eyebrow="Rules-based recommendations" title="Find my" accent="perfect plant">Six questions. Light and pet safety are strict filters; everything else adds or subtracts visible points. No AI involved.</PageHead>
      <div className="wrap">
        {s ? <div key={step} className="page max-w-2xl rounded-[2.5rem] bg-beige p-6 md:p-10">
          <p className="eyebrow">Question {step + 1} of {steps.length}</p><progress className="mt-2 h-1.5 w-full accent-forest" value={step} max={steps.length} aria-label="Progress" />
          <fieldset className="mt-5"><legend className="font-display text-3xl text-forest">{s.q}</legend><div className="mt-5 flex flex-wrap gap-3">{s.options.map(([v, t]) => <button key={v} type="button" className="chip bg-cream" aria-pressed={a[s.key] === v} onClick={() => { setA({ ...a, [s.key]: v }); setStep(step + 1) }}>{t}</button>)}</div></fieldset>
          {step > 0 && <button type="button" className="mt-6 py-2 text-sm underline" onClick={() => setStep(step - 1)}>Back</button>}
        </div> : <>
          <div className="mb-8 flex gap-3"><button type="button" className="btn" onClick={() => { setStep(0); setA({}) }}>Start again</button><button type="button" className="btn btn-ghost" onClick={() => setStep(steps.length - 1)}>Back</button></div>
          {results.length ? <ol className="grid gap-x-6 gap-y-14 sm:grid-cols-2 lg:grid-cols-3">{results.map((m, i) => <li key={m.plant.slug} className="min-w-0"><p className="mb-3 font-display text-lg italic text-earth">No. {i + 1} · {m.score} points</p><PlantCard plant={m.plant} /><ul aria-label={`Why ${m.plant.name}`} className="mt-3 list-disc space-y-1 pl-5 text-sm">{m.reasons.map((r) => <li key={r}>{r}</li>)}</ul></li>)}</ol> : <Empty title="No plant meets both strict rules">Try a different light level or relax pet safety.</Empty>}
        </>}
      </div>
    </>
  )
}
