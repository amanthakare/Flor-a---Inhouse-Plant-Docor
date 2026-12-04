import test from 'node:test'
import assert from 'node:assert/strict'
import { plants } from '../src/data/plants'
import { spaces, themes } from '../src/data/spaces'
import { collections, inspirations, seasons, seasonFor } from '../src/data/editorial'
import { addDays, daysBetween } from '../src/utils/dates'
import { completeTask, tasksFor } from '../src/utils/care'
import { filterPlants, noFilters } from '../src/utils/filter'
import { recommend } from '../src/utils/recommend'
import { compatible, companions } from '../src/utils/compat'
import { balconyPlan, cornerPlants } from '../src/utils/design'
import { schemas, read } from '../src/services/storage'
import type { MyPlant } from '../src/services/schema'

test('data: 20+ unique plants and every reference resolves', () => {
  const slugs = new Set(plants.map((p) => p.slug))
  assert.ok(plants.length >= 20); assert.equal(slugs.size, plants.length)
  assert.equal(spaces.length, 10); assert.equal(themes.length, 8); assert.equal(collections.length, 8)
  for (const list of [spaces, themes, collections, inspirations, Object.values(seasons)]) for (const x of list) for (const s of x.plants) assert.ok(slugs.has(s), s)
  for (const c of ['low-light', 'easy-care', 'hanging', 'statement', 'pet-friendly', 'flowering', 'bedroom', 'office', 'balcony', 'succulent', 'foliage'] as const) assert.ok(plants.some((p) => p.categories.includes(c)), c)
  for (const p of plants) assert.equal(p.categories.includes('pet-friendly') && !p.petSafe, false, p.slug)
})
test('dates cross month, year and leap boundaries', () => {
  assert.equal(addDays('2028-02-28', 1), '2028-02-29'); assert.equal(addDays('2026-12-31', 1), '2027-01-01')
  assert.equal(daysBetween('2026-12-04', '2026-11-30'), -4)
})
test('care schedule and completion', () => {
  const p: MyPlant = { id: 'a', slug: 'snake-plant', nickname: 'S', adopted: '2026-11-01', light: 'low', health: 'steady', every: { water: 10, fertilize: 0, repot: 365 }, last: {}, notes: '', log: [] }
  const t = tasksFor(p, '2026-12-04')
  assert.deepEqual(t.map((x) => [x.kind, x.due, x.inDays]), [['water', '2026-11-11', -23], ['repot', '2027-11-01', 332]])
  const done = completeTask(p, 'water', '2026-12-04', 'l')
  assert.equal(tasksFor(done, '2026-12-04')[0]!.due, '2026-12-14'); assert.equal(done.log.length, 1)
})
test('search, filters and sorting', () => {
  assert.deepEqual(filterPlants(plants, { ...noFilters, q: 'ficus' }, []).map((p) => p.slug).sort(), ['fiddle-leaf-fig', 'rubber-plant'])
  assert.ok(filterPlants(plants, { ...noFilters, pet: 'safe', light: 'low' }, []).every((p) => p.petSafe && p.light.includes('low')))
  const w = filterPlants(plants, { ...noFilters, sort: 'water' }, []); assert.ok(w[0]!.waterDays >= w.at(-1)!.waterDays)
  assert.equal(filterPlants(plants, { ...noFilters, favOnly: true }, ['aloe-vera']).length, 1)
})
test('recommendations respect strict rules', () => {
  const r = recommend(plants, { light: 'low', room: 'bedroom', space: 'small', maintenance: 'low', experience: 'new', petSafe: true })
  assert.ok(r.length > 0); assert.ok(r.every((m) => m.plant.petSafe && m.plant.light.includes('low') && m.reasons.length > 0))
})
test('compatibility is symmetric and tools only group compatible plants', () => {
  for (const a of plants) for (const b of plants) assert.equal(compatible(a, b), compatible(b, a))
  assert.equal(compatible(plants.find((p) => p.slug === 'boston-fern')!, plants.find((p) => p.slug === 'aloe-vera')!), false)
  assert.ok(companions(plants[0]!, plants).length > 0)
  for (const size of ['small', 'medium', 'large'] as const) for (const light of ['low', 'medium', 'bright'] as const) for (const care of ['low', 'any'] as const) {
    const g = cornerPlants(plants, size, light, care, [])
    assert.ok(g.length >= 2, `${size} ${light} ${care}`)
    for (const a of g) for (const b of g) if (a !== b) assert.ok(compatible(a, b))
  }
  for (const size of ['small', 'medium', 'large'] as const) {
    const plan = balconyPlan(plants, size, ['floor', 'railing', 'shelf', 'hanging'], [])
    assert.ok(plan.length >= 3)
    for (const a of plan) for (const b of plan) if (a.plant !== b.plant) assert.ok(compatible(a.plant, b.plant), `${a.plant.slug}/${b.plant.slug}`)
  }
})
test('stored data is validated and bad records are dropped', () => {
  assert.deepEqual(schemas.favourites.parse(['a', 5, null, 'b']), ['a', 'b'])
  assert.equal(schemas.myPlants.safeParse('nonsense').success, false)
  assert.equal(schemas.prefs.parse({ theme: 4 }).theme, 'japandi')
  const g = globalThis as unknown as { localStorage: unknown }
  g.localStorage = { getItem: () => '{broken', setItem() {} }
  assert.deepEqual(read('designs'), [])
})
test('seasons honour hemisphere', () => {
  assert.equal(seasonFor(new Date(2026, 11, 4)), 'winter'); assert.equal(seasonFor(new Date(2026, 11, 4), true), 'summer')
})
