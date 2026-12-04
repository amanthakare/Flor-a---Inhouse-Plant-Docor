import { useEffect, useState, type ReactNode } from 'react'
import { LuHeart, LuMenu, LuX, LuLeaf } from 'react-icons/lu'
import { Link, useLocation } from '../navigation/router'
import { useToggle } from '../../hooks/useStore'

const nav: [string, string][] = [['/', 'Home'], ['/plants', 'Discover Plants'], ['/style', 'Style Your Space'], ['/my-space', 'My Space'], ['/care', 'Plant Care'], ['/inspiration', 'Inspiration'], ['/collections', 'Collections']]
const active = (path: string, to: string) => to === '/' ? path === '/' : path === to || path.startsWith(`${to}/`)
const Wordmark = () => <span className="flex items-center gap-2 font-display text-2xl tracking-[0.14em]"><LuLeaf aria-hidden className="text-moss" />VERDANT</span>

export function Layout({ children }: { children: ReactNode }) {
  const { path } = useLocation()
  const [open, setOpen] = useState(false)
  const favs = useToggle('favourites').ids.length
  useEffect(() => setOpen(false), [path])
  useEffect(() => {
    if (!open) return
    const esc = (e: KeyboardEvent) => e.key === 'Escape' && setOpen(false)
    window.addEventListener('keydown', esc)
    return () => window.removeEventListener('keydown', esc)
  }, [open])
  const links = (cls: string) => nav.map(([to, text]) => <Link key={to} to={to} aria-current={active(path, to) ? 'page' : undefined} className={`${cls} ${active(path, to) ? 'text-earth underline decoration-earth underline-offset-8' : 'hover:text-earth'}`}>{text}</Link>)
  return (
    <div className="flex min-h-screen flex-col">
      <a href="#main" className="sr-only focus:not-sr-only focus:fixed focus:left-3 focus:top-3 focus:z-50 focus:rounded-full focus:bg-forest focus:px-4 focus:py-2 focus:text-cream">Skip to content</a>
      <header className="sticky top-0 z-30 border-b border-ink/10 bg-cream/95 backdrop-blur">
        <div className="wrap flex h-[4.5rem] items-center justify-between gap-4">
          <Link to="/" aria-label="VERDANT home" className="text-forest"><Wordmark /></Link>
          <nav aria-label="Primary" className="hidden gap-5 text-[0.82rem] font-semibold xl:flex">{links('py-2')}</nav>
          <div className="flex items-center gap-2">
            <Link to="/plants?fav=1" aria-label={`Favourites, ${favs} saved`} className="relative grid h-11 w-11 place-items-center rounded-full border border-ink/15"><LuHeart aria-hidden />{favs > 0 && <span className="absolute -right-1 -top-1 grid h-5 min-w-5 place-items-center rounded-full bg-earth px-1 text-[10px] font-bold text-white">{favs}</span>}</Link>
            <button type="button" className="grid h-11 w-11 place-items-center rounded-full bg-forest text-cream xl:hidden" aria-expanded={open} aria-controls="mobile-menu" aria-label={open ? 'Close menu' : 'Open menu'} onClick={() => setOpen(!open)}>{open ? <LuX aria-hidden /> : <LuMenu aria-hidden />}</button>
          </div>
        </div>
        {open && <nav id="mobile-menu" aria-label="Mobile" className="page flex max-h-[calc(100dvh-4.5rem)] flex-col overflow-y-auto border-t border-ink/10 bg-cream px-6 py-4 font-display text-2xl text-forest xl:hidden">{links('py-3')}<Link to="/find" className="py-3 italic">Find my perfect plant</Link></nav>}
      </header>
      <main id="main" tabIndex={-1} className="flex-1 outline-none"><div key={path} className="page">{children}</div></main>
      <footer className="mt-24 bg-forest text-cream">
        <div className="wrap grid gap-10 py-16 md:grid-cols-[2fr_1fr_1fr]">
          <div><Wordmark /><p className="mt-3 font-display text-2xl italic text-sage">Bring Nature Home</p><p className="mt-4 max-w-sm text-sm text-cream/75">Plant discovery, botanical styling and care. Everything you save stays in this browser.</p></div>
          <nav aria-label="Footer" className="flex flex-col items-start gap-2 text-sm">{nav.slice(1, 5).map(([to, t]) => <Link key={to} to={to} className="py-1 hover:text-sage">{t}</Link>)}</nav>
          <nav aria-label="More" className="flex flex-col items-start gap-2 text-sm">{[...nav.slice(5), ['/find', 'Find My Perfect Plant'], ['/care?tab=journal', 'Botanical Journal'], ['/style?tool=balcony', 'Balcony Studio']].map(([to, t]) => <Link key={to} to={to!} className="py-1 hover:text-sage">{t}</Link>)}</nav>
        </div>
        <div className="border-t border-cream/20"><p className="wrap py-6 text-sm text-cream">© {new Date().getFullYear()} VERDANT. Designed and Maintained by Aman Thakare.</p><p className="wrap pb-6 text-xs text-cream/60">Photography via Unsplash. Pet-safety and care notes are general guidance; confirm with a veterinarian or grower.</p></div>
      </footer>
    </div>
  )
}
