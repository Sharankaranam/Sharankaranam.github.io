import { useState } from 'react'
import { animated, useSpring } from '@react-spring/web'

// The real fatigue sets of the load manager (backend/fuzzy_engine/it2_sets.py):
// four corners for the loosest meaning of each word and four for the strictest.
type Four = [number, number, number, number]
const SETS: { word: string; key: string; loose: Four; strict: Four }[] = [
  { word: 'energized', key: 'amber', loose: [0, 0, 30, 50], strict: [0, 0, 20, 40] },
  { word: 'drained', key: 'tomato', loose: [30, 45, 55, 70], strict: [40, 50, 50, 60] },
  { word: 'exhausted', key: 'violet', loose: [55, 75, 100, 100], strict: [65, 85, 100, 100] },
]
const fit = (x: number, [a, b, c, d]: Four) =>
  x < a || x > d ? 0 : x < b ? (x - a) / (b - a) : x <= c ? 1 : (d - x) / (d - c)
const H = 300
const poly = ([a, b, c, d]: Four) =>
  `M${a * 10} ${H}L${b * 10} 20L${c * 10} 20L${d * 10} ${H}Z`

export function read(x: number) {
  const r = SETS.map((s) => ({ word: s.word, hi: fit(x, s.loose), lo: Math.min(fit(x, s.strict), fit(x, s.loose)) }))
    .filter((s) => s.hi > 0.004)
    .sort((a, b) => b.hi - a.hi)
  const top = r[0]
  const how = top.lo >= 0.8 ? 'Definitely' : top.lo >= 0.4 ? 'Probably' : 'Maybe'
  return { r, text: r.length === 1 ? `${how} ${top.word}.` : `${how} ${top.word}, maybe ${r[1].word}. I’m not sure.` }
}

export default function FuzzyHero() {
  const [x, setX] = useState(64)
  const { left } = useSpring({ from: { left: 8 }, to: { left: x }, config: { tension: 170, friction: 24 } })
  const { r, text } = read(x)
  return (
    <div className="fz">
      <div className="fz-read">
        <label htmlFor="tired">How tired are you?</label>
        <output htmlFor="tired" aria-live="polite">{text}</output>
        <p className="fz-nums">
          {r.map((s) => (
            <span key={s.word}><i className={`dot ${s.word}`} />{s.word} {Math.round(s.lo * 100)} to {Math.round(s.hi * 100)}%</span>
          ))}
        </p>
      </div>
      <div className="fz-plot">
        <svg viewBox={`0 0 1000 ${H}`} preserveAspectRatio="none" aria-hidden="true">
          {SETS.map((s) => (
            <g key={s.key} className={`set ${s.word}`}>
              <path d={poly(s.loose)} className="loose" />
              <path d={poly(s.strict)} className="strict" />
            </g>
          ))}
        </svg>
        <animated.div className="fz-mark" style={{ left: left.to((v) => `${v}%`) }}><span>{x}</span></animated.div>
        <input id="tired" type="range" min={0} max={100} value={x} onChange={(e) => setX(+e.target.value)} aria-valuetext={`${x} out of 100. ${text}`} />
      </div>
    </div>
  )
}
