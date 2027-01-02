// Puts the finished HTML into dist/index.html, so the text shows before any script runs.
import { readFileSync, writeFileSync, rmSync, readdirSync, mkdirSync } from 'node:fs'
import assert from 'node:assert/strict'
const { html, stories, REAL, RUN, BEST, HOME, cost, PLAN, guess } = await import('./.ssr/prerender.js')
// The build stops if the numbers on the page go wrong.
assert.equal(cost(PLAN).toFixed(2), '5.75')
assert.equal(guess({ work: 0, about: 14, tries: 0 }).who, 'You might be hiring.')
for (const s of [{ work: 0, about: 0, tries: 0 }, { work: 300, about: 40, tries: 9 }]) { const g = guess(s); assert(g.lo >= 0 && g.lo < g.hi && g.hi <= 100) }
assert.deepEqual(REAL.map((x) => x.lines.filter((l) => l.score >= 0.675).length), [1, 1, 0])
assert.equal(RUN.at(-1).t, 640)
assert.equal(cost(HOME).toFixed(2), '11.13')
// the matching story says the run finds the best pairs: its most used pairs must be the best ones
assert.deepEqual(RUN.at(-1).n.map((r) => r.indexOf(Math.max(...r))), BEST)
const font = (n) => readdirSync('dist/assets').find((f) => f.startsWith(n) && f.endsWith('.woff2'))
const pre = ['bricolage-grotesque-latin-standard-normal', 'hanken-grotesk-latin-wght-normal'].map((n) => `<link rel="preload" href="/assets/${font(n)}" as="font" type="font/woff2" crossorigin>`).join('\n')
const fill = (shell, body) => shell.replace('</head>', () => pre + '\n</head>').replace('<div id="root"></div>', () => `<div id="root">${body}</div>`)
const main = fill(readFileSync('dist/index.html', 'utf8'), html())
assert(main.includes('CiteRight</'))
writeFileSync('dist/index.html', main)
// one story page per project, all from the same shell
const shell = readFileSync('dist/story/index.html', 'utf8')
for (const { id, name, line, body } of stories()) {
  const page = fill(shell, body).replaceAll('%NAME%', name).replaceAll('%ID%', id).replaceAll('%LINE%', line)
  assert(page.includes(name) && !/%[A-Z]+%/.test(page))
  mkdirSync(`dist/${id}`, { recursive: true })
  writeFileSync(`dist/${id}/index.html`, page)
}
rmSync('dist/story', { recursive: true })
rmSync('.ssr', { recursive: true })
