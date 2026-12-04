import type { Form } from '../../types'
import type { DesignItem } from '../../services/schema'

export const pots: Record<DesignItem['pot'], { label: string; fill: string; rim: string }> = {
  terracotta: { label: 'Terracotta', fill: '#B5704B', rim: '#9A5B3A' }, ceramic: { label: 'White ceramic', fill: '#F3EFE6', rim: '#D8D0C0' },
  stone: { label: 'Stone', fill: '#A9A69C', rim: '#8D8A80' }, basket: { label: 'Woven basket', fill: '#C6A572', rim: '#8A6848' }, charcoal: { label: 'Charcoal', fill: '#33382F', rim: '#1F231D' },
}
const leaf = (x: number, y: number, rx: number, ry: number, rot: number, fill: string) => <ellipse key={`${x}-${y}-${rot}`} cx={x} cy={y} rx={rx} ry={ry} fill={fill} transform={`rotate(${rot} ${x} ${y})`} />
const G = ['#244F38', '#4E7248', '#788C62']
function foliage(form: Form) {
  switch (form) {
    case 'upright': return [-14, -7, 0, 7, 14].map((a, i) => leaf(50 + a * 1.2, 50 - (i % 2) * 6, 5, 34, a, G[i % 3]!))
    case 'palm': return [-75, -50, -25, 0, 25, 50, 75].map((a, i) => <g key={a} transform={`rotate(${a} 50 82)`}>{leaf(50, 38, 5, 30, 0, G[i % 3]!)}</g>)
    case 'fern': return [-100, -72, -45, -18, 10, 38, 65, 96].map((a, i) => <g key={a} transform={`rotate(${a} 50 80)`}>{leaf(50, 52, 6, 26, 0, G[(i + 1) % 3]!)}</g>)
    case 'trailing': return [[30, 70], [22, 90], [28, 110], [70, 72], [78, 94], [72, 116], [50, 62], [38, 55], [64, 55], [18, 124]].map(([x, y], i) => leaf(x!, y!, 10, 7, i * 37, G[i % 3]!))
    case 'rosette': return [-80, -55, -30, -8, 14, 36, 60, 82].map((a, i) => <g key={a} transform={`rotate(${a} 50 82)`}>{leaf(50, 66, 6, 17, 0, ['#788C62', '#A3B89C', '#4E7248'][i % 3]!)}</g>)
    case 'bloom': return [...[-50, -20, 15, 48].map((a, i) => <g key={a} transform={`rotate(${a} 50 82)`}>{leaf(50, 57, 9, 25, 0, G[i % 3]!)}</g>), ...[[36, 26], [58, 16], [68, 38]].map(([x, y]) => leaf(x!, y!, 7, 9, 20, '#F9F5EC'))]
    default: return [[28, 42, -45], [72, 38, 45], [50, 20, 0], [36, 64, -70], [66, 62, 65], [52, 46, 15]].map(([x, y, r], i) => leaf(x!, y!, 15, 21, r!, G[i % 3]!))
  }
}
/** Illustrated plant-in-pot used by the layout previews (not a photograph). */
export function PlantArt({ form, pot, className = '' }: { form: Form; pot: DesignItem['pot']; className?: string }) {
  const c = pots[pot]
  return (
    <svg viewBox="0 0 100 135" className={className} aria-hidden="true" overflow="visible">
      <ellipse cx="50" cy="128" rx="30" ry="5" fill="#000" opacity=".18" />
      {form !== 'trailing' && foliage(form)}
      <path d="M28 82H72L66 126Q50 131 34 126Z" fill={c.fill} /><rect x="25" y="78" width="50" height="8" rx="3" fill={c.rim} />
      {pot === 'basket' && [94, 104, 114].map((y) => <path key={y} d={`M31 ${y}H69`} stroke={c.rim} strokeWidth="2" strokeDasharray="5 3" />)}
      {form === 'trailing' && foliage(form)}
    </svg>
  )
}
