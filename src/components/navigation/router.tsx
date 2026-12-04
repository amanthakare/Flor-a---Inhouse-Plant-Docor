import { useSyncExternalStore, type AnchorHTMLAttributes, type MouseEvent } from 'react'

const listeners = new Set<() => void>()
const subscribe = (l: () => void) => { listeners.add(l); window.addEventListener('popstate', l); return () => { listeners.delete(l); window.removeEventListener('popstate', l) } }
export function navigate(to: string, replace = false) {
  const samePath = new URL(to, location.origin).pathname === location.pathname
  history[replace ? 'replaceState' : 'pushState'](null, '', to)
  listeners.forEach((l) => l())
  if (!samePath) window.scrollTo({ top: 0, behavior: 'instant' })
}
export function useLocation() {
  const href = useSyncExternalStore(subscribe, () => location.pathname + location.search)
  const url = new URL(href, location.origin)
  return { path: url.pathname.replace(/\/+$/, '') || '/', query: url.searchParams }
}
export function Link({ to, onClick, ...rest }: AnchorHTMLAttributes<HTMLAnchorElement> & { to: string }) {
  return <a {...rest} href={to} onClick={(e: MouseEvent<HTMLAnchorElement>) => {
    onClick?.(e)
    if (e.defaultPrevented || e.button !== 0 || e.metaKey || e.ctrlKey || e.shiftKey || e.altKey) return
    e.preventDefault(); navigate(to)
  }} />
}
