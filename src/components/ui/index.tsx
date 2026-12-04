import { useEffect, useRef, useState, type ReactNode } from 'react'
import type { Photo } from '../../types'

/** Remote photograph with loading shimmer and a drawn fallback, so layout never breaks. */
export function Img({ photo, className = '', eager = false, label = true }: { photo: Photo; className?: string; eager?: boolean; label?: boolean }) {
  const [state, setState] = useState<'loading' | 'ok' | 'failed'>('loading')
  const ref = useRef<HTMLImageElement>(null)
  useEffect(() => {
    const el = ref.current
    setState(el?.complete ? (el.naturalWidth ? 'ok' : 'failed') : 'loading')
  }, [photo.src])
  return (
    <div className={`relative overflow-hidden bg-beige ${state === 'loading' ? 'shimmer' : ''} ${className}`}>
      {state === 'failed' ? (
        <div role="img" aria-label={photo.alt} className="absolute inset-0 grid place-items-center bg-linear-to-br from-sage to-deep">
          <svg viewBox="0 0 64 64" className="w-1/3 max-w-24 text-cream/80" aria-hidden="true"><path d="M54 8C26 9 11 25 15 48c24 4 40-12 39-40ZM12 58c6-17 17-28 30-35" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" /></svg>
        </div>
      ) : (
        <img ref={ref} src={photo.src} alt={photo.alt} loading={eager ? 'eager' : 'lazy'} decoding="async" onLoad={() => setState('ok')} onError={() => setState('failed')} className={`absolute inset-0 h-full w-full object-cover transition-opacity duration-700 ${state === 'ok' ? 'opacity-100' : 'opacity-0'}`} />
      )}
      {label && photo.representative && <span className="absolute bottom-2 left-1/2 -translate-x-1/2 whitespace-nowrap rounded-full bg-ink/70 px-2 py-0.5 text-[10px] text-cream">Representative photo</span>}
    </div>
  )
}
export function Reveal({ children, className = '' }: { children: ReactNode; className?: string }) {
  const ref = useRef<HTMLDivElement>(null)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    if (!('IntersectionObserver' in window)) { setSeen(true); return }
    const io = new IntersectionObserver((e) => { if (e.some((x) => x.isIntersecting)) { setSeen(true); io.disconnect() } }, { rootMargin: '0px 0px -40px 0px' })
    io.observe(ref.current!)
    return () => io.disconnect()
  }, [])
  return <div ref={ref} className={`reveal ${seen ? 'in' : ''} ${className}`}>{children}</div>
}
export function PageHead({ eyebrow, title, accent, children }: { eyebrow: string; title: string; accent?: string; children?: ReactNode }) {
  return (
    <header className="wrap pt-12 pb-8 md:pt-20 md:pb-12">
      <p className="eyebrow">{eyebrow}</p>
      <h1 className="mt-3 max-w-3xl text-4xl leading-[1.08] text-forest md:text-6xl">{title} {accent && <em className="font-normal text-moss">{accent}</em>}</h1>
      {children && <div className="mt-4 max-w-2xl text-base leading-relaxed text-ink/75">{children}</div>}
    </header>
  )
}
export function Tabs<T extends string>({ label, value, options, onChange }: { label: string; value: T; options: [T, string][]; onChange: (v: T) => void }) {
  return <div role="group" aria-label={label} className="flex flex-wrap gap-2">{options.map(([v, text]) => <button key={v} type="button" className="chip" aria-pressed={v === value} onClick={() => onChange(v)}>{text}</button>)}</div>
}
export function Select({ label, value, onChange, options }: { label: string; value: string; onChange: (v: string) => void; options: [string, string][] }) {
  return <label className="field">{label}<select aria-label={label} className="input" value={value} onChange={(e) => onChange(e.target.value)}>{options.map(([v, t]) => <option key={v} value={v}>{t}</option>)}</select></label>
}
export function Swatches({ colors }: { colors: string[] }) {
  return <ul aria-label="Colour palette" className="flex flex-wrap gap-3">{colors.map((c) => <li key={c} className="text-center"><span className="block h-12 w-12 rounded-full border border-ink/15" style={{ background: c }} /><span className="mt-1 block text-[10px] text-ink/70">{c}</span></li>)}</ul>
}
export function Empty({ title, children, as: H = 'h2' }: { title: string; children?: ReactNode; as?: 'h1' | 'h2' }) {
  return <div className="rounded-3xl border border-dashed border-moss/60 px-6 py-14 text-center"><H className="text-2xl text-forest">{title}</H><div className="mt-3 text-ink/70">{children}</div></div>
}
