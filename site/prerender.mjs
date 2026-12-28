// Puts the finished HTML into dist/index.html, so the text shows before any script runs.
import { readFileSync, writeFileSync, rmSync, readdirSync } from 'node:fs'
const { html } = await import('./.ssr/prerender.js')
let page = readFileSync('dist/index.html', 'utf8')
const font = (n) => readdirSync('dist/assets').find((f) => f.startsWith(n) && f.endsWith('.woff2'))
const pre = ['bricolage-grotesque-latin-standard-normal', 'hanken-grotesk-latin-wght-normal'].map((n) => `<link rel="preload" href="/assets/${font(n)}" as="font" type="font/woff2" crossorigin>`).join('\n')
page = page.replace('</head>', pre + '\n</head>').replace('<div id="root"></div>', `<div id="root">${html()}</div>`)
if (!page.includes('CiteRight')) throw new Error('prerender failed')
writeFileSync('dist/index.html', page)
rmSync('.ssr', { recursive: true })
