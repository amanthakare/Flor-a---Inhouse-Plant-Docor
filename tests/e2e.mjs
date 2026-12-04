// Browser checks. Run `npm run dev`, then: node tests/e2e.mjs  (needs Playwright)
import { createRequire } from 'node:module'
import assert from 'node:assert/strict'
const { chromium } = createRequire(import.meta.url)(process.env.PLAYWRIGHT ?? 'playwright')
const base = process.env.BASE ?? 'http://localhost:5173'
const browser = await chromium.launch(process.env.CHROME ? { executablePath: process.env.CHROME } : {})
const context = await browser.newContext({ viewport: { width: 1440, height: 900 } })
await context.route(/^https:\/\//, (r) => r.abort()) // offline: also exercises image fallbacks
const page = await context.newPage()
const errors = []
page.on('pageerror', (e) => errors.push(e.message))
page.on('console', (m) => { if (m.type() === 'error' && !m.text().includes('Failed to load resource')) errors.push(m.text()) })
page.on('dialog', (d) => d.accept())
let failures = 0
async function check(name, fn) { try { await fn(); console.log('PASS', name) } catch (e) { failures++; console.log('FAIL', name, e.message.split('\n').slice(0, 4).join(' | ')) } }
const go = async (p) => { await page.goto(base + p); await page.waitForSelector('h1') }
const routes = ['/', '/plants', '/plants/monstera-deliciosa', '/style', '/style?theme=boho', '/style?tool=corner', '/style?tool=balcony', '/my-space', '/care', '/care?tab=journal', '/inspiration', '/collections', '/collections?c=tropical', '/find', '/nope']
for (const w of [1440, 1024, 768, 390]) await check(`layout ${w}px: routes render, no overflow, footer credit`, async () => {
  await page.setViewportSize({ width: w, height: 900 })
  const bad = []
  for (const r of routes) {
    await go(r)
    const over = await page.evaluate(() => {
      const vw = document.documentElement.clientWidth
      return [...document.querySelectorAll('main *, header *, footer *')].filter((el) => { const b = el.getBoundingClientRect(); if (!b.width || b.right <= vw + 1) return false; for (let p = el.parentElement; p; p = p.parentElement) { const o = getComputedStyle(p).overflowX; if (p !== document.body && o !== 'visible') return false } return true }).slice(0, 3).map((e) => `${e.tagName}.${String(e.className).slice(0, 50)}`)
    })
    if (over.length) bad.push(`${r}: ${over}`)
    assert.match(await page.locator('footer').innerText(), new RegExp(`© ${new Date().getFullYear()} VERDANT. Designed and Maintained by Aman Thakare.`))
  }
  assert.deepEqual(bad, [])
})
await page.setViewportSize({ width: 1440, height: 900 })
await check('primary navigation', async () => {
  await go('/')
  for (const [name, path] of [['Discover Plants', '/plants'], ['Style Your Space', '/style'], ['My Space', '/my-space'], ['Plant Care', '/care'], ['Inspiration', '/inspiration'], ['Collections', '/collections'], ['Home', '/']]) {
    await page.getByRole('navigation', { name: 'Primary' }).getByRole('link', { name, exact: true }).click(); assert.equal(new URL(page.url()).pathname, path)
  }
})
await check('image fallback replaces broken photos', async () => { await go('/plants'); await page.waitForSelector('main div[role=img]'); })
await check('search, filter, sort, reset', async () => {
  await go('/plants'); const status = page.locator('main [role=status]')
  await page.getByPlaceholder('Search by common').fill('palm'); assert.equal(await status.innerText(), '2 plants')
  await page.getByLabel('Pet safety').selectOption('toxic'); assert.equal(await status.innerText(), '0 plants')
  await page.getByRole('button', { name: 'Reset filters' }).click(); assert.equal(await status.innerText(), '24 plants')
  await page.getByLabel('Sort by').selectOption('height'); assert.equal(await page.locator('main article h3').first().innerText(), 'Fiddle-Leaf Fig')
  await page.getByLabel('Category', { exact: true }).selectOption('succulent'); assert.equal(await status.innerText(), '4 plants')
})
await check('favourites persist after reload', async () => {
  await go('/plants'); await page.getByRole('button', { name: 'Reset filters' }).click()
  await page.getByRole('button', { name: 'Add Monstera to favourites' }).click(); await page.reload()
  await page.getByRole('link', { name: 'Favourites, 1 saved' }).click(); assert.equal(await page.locator('main article').count(), 1)
  await page.getByRole('button', { name: 'Remove Monstera from favourites' }).click(); await page.getByText('No favourites yet').waitFor()
})
await check('plant detail and add to My Plants, then care completion', async () => {
  await go('/plants/zz-plant'); await page.getByRole('button', { name: 'Add to My Plants' }).click(); await page.getByText('1 in My Plants').waitFor()
  await go('/care')
  const done = page.getByRole('button', { name: 'Mark Water done for Window Monstera' })
  assert.match(await page.getByRole('region', { name: 'Overdue' }).innerText(), /Window Monstera[\s\S]*2 days overdue/)
  await done.click(); assert.match(await page.getByRole('region', { name: 'Upcoming' }).innerText(), /Water · Window Monstera[\s\S]*in 8 days/)
  await page.reload(); assert.equal(await done.count(), 1); assert.doesNotMatch(await page.getByRole('region', { name: 'Overdue' }).innerText(), /Window Monstera/)
  await page.locator('summary', { hasText: 'ZZ Plant' }).click()
  const d = page.locator('details[open]'); await d.getByLabel('Name').fill('Desk ZZ'); await d.getByRole('button', { name: 'Save changes' }).click(); await page.locator('summary', { hasText: 'Desk ZZ' }).waitFor()
  await d.getByRole('button', { name: 'Remove' }).click(); assert.equal(await page.locator('summary', { hasText: 'Desk ZZ' }).count(), 0)
})
const png = Buffer.from('iVBORw0KGgoAAAANSUhEUgAAAAEAAAABCAYAAAAfFcSJAAAADUlEQVR42mNk+M9QDwADhgGAWjR9awAAAABJRU5ErkJggg==', 'base64')
await check('journal entry with photo persists', async () => {
  await go('/care?tab=journal'); await page.getByLabel('Title').fill('New leaf'); await page.getByLabel('Photograph').setInputFiles({ name: 'a.png', mimeType: 'image/png', buffer: png })
  await page.getByAltText('Preview of your photograph').waitFor(); await page.getByRole('button', { name: 'Add to journal' }).click(); await page.reload()
  await page.getByRole('heading', { name: 'New leaf' }).waitFor(); await page.getByAltText('New leaf').waitFor()
  assert.match(await page.locator('main').innerText(), /Window Monstera: Water completed/)
})
await check('room design: upload, place, move, save, reopen, delete', async () => {
  await go('/my-space?room=bedroom&theme=boho')
  await page.getByLabel('Upload your room').setInputFiles({ name: 'room.png', mimeType: 'image/png', buffer: png }); await page.getByAltText('Your uploaded room').waitFor()
  await page.getByRole('button', { name: 'Place plant' }).click()
  const token = page.getByTestId('canvas').getByRole('button').first()
  const before = await token.getAttribute('style'); await token.focus(); await page.keyboard.press('ArrowRight'); assert.notEqual(await token.getAttribute('style'), before)
  const box = await token.boundingBox(); await page.mouse.move(box.x + box.width / 2, box.y + box.height / 2); await page.mouse.down(); await page.mouse.move(box.x + 300, box.y - 40, { steps: 5 }); await page.mouse.up()
  await page.getByLabel('Pot style').selectOption('basket'); await page.getByLabel('Plant size').selectOption('large')
  const moved = await token.getAttribute('style')
  await page.getByLabel('Design name').fill('Calm corner'); await page.getByRole('button', { name: 'Save design' }).click(); await page.reload()
  await page.getByRole('button', { name: 'Open Calm corner' }).click(); assert.equal(await token.getAttribute('style'), moved); await page.getByAltText('Your uploaded room').waitFor()
  await page.getByLabel('Upload your room').setInputFiles({ name: 'x.txt', mimeType: 'text/plain', buffer: Buffer.from('x') }); await page.getByRole('alert').waitFor()
  await page.getByRole('button', { name: 'Delete Calm corner' }).click(); await page.getByText('Nothing saved yet').waitFor()
})
await check('finder wizard returns explained results', async () => {
  await go('/find')
  for (const a of ['Low: far from windows', 'Bedroom', 'A shelf or sill', 'Every couple of weeks', 'Just starting', 'Yes, pets or little ones']) await page.getByRole('button', { name: a, exact: true }).click()
  assert.ok(await page.locator('main ol > li article').count() >= 1); assert.match(await page.locator('main').innerText(), /non-toxic/)
})
await check('inspiration search, save, unsave', async () => {
  await go('/inspiration'); await page.getByLabel('Search inspiration').fill('shelf'); assert.ok(await page.locator('main article').count() >= 1)
  await page.getByLabel('Search inspiration').fill(''); await page.getByRole('button', { name: 'Save The living canopy' }).click(); await page.reload()
  await page.getByRole('button', { name: 'Saved (1)' }).click(); assert.equal(await page.locator('main article').count(), 1)
  await page.getByRole('button', { name: 'Unsave The living canopy' }).click(); await page.getByText('No saved ideas here').waitFor()
})
await check('studio rooms, themes and tools respond', async () => {
  await go('/style'); await page.getByRole('button', { name: 'Bathroom' }).click(); await page.getByRole('heading', { name: 'Bathroom', exact: true }).waitFor()
  await page.getByRole('button', { name: 'Design themes' }).click(); await page.getByRole('button', { name: 'Bohemian Jungle' }).click(); await page.getByRole('heading', { name: 'Bohemian Jungle' }).waitFor()
  await go('/style?tool=balcony'); for (const z of ['floor', 'railing', 'shelf']) await page.getByRole('button', { name: z, exact: true }).click(); await page.getByText('Choose at least one arrangement').waitFor()
})
await check('corrupt storage does not break the app', async () => {
  await go('/'); await page.evaluate(() => { for (const k of ['favourites', 'myPlants', 'journal', 'designs', 'prefs']) localStorage.setItem('verdant:v1:' + k, '{oops') }); await go('/care'); await go('/my-space')
})
await check('mobile menu', async () => {
  await page.setViewportSize({ width: 390, height: 844 }); await go('/')
  await page.getByRole('button', { name: 'Open menu' }).click(); await page.keyboard.press('Escape'); assert.equal(await page.locator('#mobile-menu').count(), 0)
  await page.getByRole('button', { name: 'Open menu' }).click(); await page.locator('#mobile-menu').getByRole('link', { name: 'Plant Care' }).click(); assert.equal(new URL(page.url()).pathname, '/care'); assert.equal(await page.locator('#mobile-menu').count(), 0)
})
await check('accessibility basics: names, labels, alt text, one h1', async () => {
  const bad = []
  for (const r of routes) { await go(r); bad.push(...await page.evaluate((r) => { const o = []; if (document.querySelectorAll('h1').length !== 1) o.push(r + ' h1'); for (const e of document.querySelectorAll('button, a')) if (!(e.textContent.trim() || e.getAttribute('aria-label') || e.querySelector('img[alt]:not([alt=""]), [aria-label]'))) o.push(r + ' unnamed ' + e.outerHTML.slice(0, 80)); for (const e of document.querySelectorAll('input, select, textarea, progress')) if (!(e.labels?.length || e.getAttribute('aria-label'))) o.push(r + ' unlabelled ' + e.outerHTML.slice(0, 80)); return o }, r)) }
  assert.deepEqual(bad, [])
})
await check('no console or page errors', async () => assert.deepEqual(errors, []))
if (process.env.SHOTS) for (const [w, r, n] of [[1440, '/', 'home'], [390, '/', 'home-m'], [1440, '/style?tool=balcony', 'balcony'], [390, '/my-space', 'myspace-m'], [1440, '/care', 'care']]) {
  await page.setViewportSize({ width: w, height: 900 }); await page.evaluate(() => localStorage.clear()); await go(r)
  await page.addStyleTag({ content: '.reveal{opacity:1!important;transform:none!important}.page{animation:none!important}' }); await page.waitForTimeout(500)
  await page.screenshot({ path: `${process.env.SHOTS}/${n}.png`, fullPage: n !== 'home' })
}
await browser.close()
console.log(failures ? `${failures} FAILED` : 'ALL PASSED'); process.exit(failures ? 1 : 0)
