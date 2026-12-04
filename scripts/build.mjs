import * as esbuild from 'esbuild'
import { compile } from 'tailwindcss'
import { readFile, writeFile, mkdir, rm, readdir, cp } from 'node:fs/promises'
import { createServer } from 'node:http'
import { createRequire } from 'node:module'
import { createHash } from 'node:crypto'
import { dirname, join, extname } from 'node:path'

const require = createRequire(import.meta.url)
const hash = (s) => createHash('sha1').update(s).digest('hex').slice(0, 10)

async function sources(dir) {
  const out = []
  for (const e of await readdir(dir, { withFileTypes: true })) {
    const p = join(dir, e.name)
    if (e.isDirectory()) out.push(...await sources(p))
    else if (/\.tsx?$/.test(e.name)) out.push(await readFile(p, 'utf8'))
  }
  return out
}

async function css() {
  const compiler = await compile(await readFile('src/styles/index.css', 'utf8'), {
    base: process.cwd(),
    loadStylesheet: async (id, base) => {
      const path = id === 'tailwindcss' ? require.resolve('tailwindcss/index.css') : join(base, id)
      return { path, base: dirname(path), content: await readFile(path, 'utf8') }
    },
  })
  const candidates = new Set((await sources('src')).join('\n').split(/[\s"'`<>{}=;]+/).filter(Boolean))
  return compiler.build([...candidates])
}

async function build() {
  await rm('dist', { recursive: true, force: true })
  await mkdir('dist/assets', { recursive: true })
  const js = await esbuild.build({
    entryPoints: ['src/main.tsx'], bundle: true, minify: true, format: 'esm', jsx: 'automatic',
    target: 'es2022', write: false, define: { 'process.env.NODE_ENV': '"production"' }, logLevel: 'warning',
  })
  const code = js.outputFiles[0].text
  const style = (await esbuild.transform(await css(), { loader: 'css', minify: true })).code
  const jsName = `app-${hash(code)}.js`, cssName = `app-${hash(style)}.css`
  await writeFile(`dist/assets/${jsName}`, code)
  await writeFile(`dist/assets/${cssName}`, style)
  const html = (await readFile('index.html', 'utf8')).replace('__CSS__', `/assets/${cssName}`).replace('__JS__', `/assets/${jsName}`)
  await writeFile('dist/index.html', html)
  await cp('public', 'dist', { recursive: true })
  console.log(`Built dist/ (js ${(code.length / 1024).toFixed(0)} kB, css ${(style.length / 1024).toFixed(0)} kB)`)
}

await build()

if (process.argv.includes('--serve')) {
  const { watch } = await import('node:fs')
  let timer
  watch('src', { recursive: true }, () => { clearTimeout(timer); timer = setTimeout(() => build().catch(console.error), 150) })
  const mime = { '.js': 'text/javascript', '.css': 'text/css', '.html': 'text/html', '.svg': 'image/svg+xml' }
  createServer(async (req, res) => {
    const path = new URL(req.url, 'http://x').pathname
    const file = path.includes('..') || !extname(path) ? '/index.html' : path
    try {
      const body = await readFile(join('dist', file))
      res.writeHead(200, { 'content-type': mime[extname(file)] ?? 'application/octet-stream' }).end(body)
    } catch { res.writeHead(404).end('Not found') }
  }).listen(Number(process.env.PORT ?? 5173), () => console.log(`http://localhost:${process.env.PORT ?? 5173}`))
}
