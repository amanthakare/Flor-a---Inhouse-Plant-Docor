import * as esbuild from 'esbuild'
import { spawnSync } from 'node:child_process'
await esbuild.build({ entryPoints: ['tests/logic.test.ts'], bundle: true, platform: 'node', format: 'esm', outfile: '.tmp/logic.test.mjs', logLevel: 'warning' })
process.exit(spawnSync(process.execPath, ['--test', '.tmp/logic.test.mjs'], { stdio: 'inherit' }).status ?? 1)
