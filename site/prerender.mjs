// Puts the finished HTML into dist/index.html, so the text shows before any script runs.
import { readFileSync, writeFileSync, rmSync, readdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const { html, cost, PLAN, guess } = await import('./.ssr/prerender.js')
// The build stops if the numbers on the page go wrong.
assert.equal(cost(PLAN).toFixed(2), '5.75')
assert.equal(guess({ work: 0, about: 14, tries: 0 }).who, 'You might be hiring.')
for (const s of [{ work: 0, about: 0, tries: 0 }, { work: 300, about: 40, tries: 9 }]) { const g = guess(s); assert(g.lo >= 0 && g.lo < g.hi && g.hi <= 100) }
let page = readFileSync('dist/index.html', 'utf8')
const font = (n) => readdirSync('dist/assets').find((f) => f.startsWith(n) && f.endsWith('.woff2'))
const pre = ['bricolage-grotesque-latin-standard-normal', 'hanken-grotesk-latin-wght-normal'].map((n) => `<link rel="preload" href="/assets/${font(n)}" as="font" type="font/woff2" crossorigin>`).join('\n')
page = page.replace('</head>', pre + '\n</head>').replace('<div id="root"></div>', `<div id="root">${html()}</div>`)
if (!page.includes('CiteRight')) throw new Error('prerender failed')
writeFileSync('dist/index.html', page)
rmSync('.ssr', { recursive: true })
