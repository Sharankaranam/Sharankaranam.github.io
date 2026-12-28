import { useEffect, useLayoutEffect, useMemo, useRef, useState, type PointerEvent } from 'react'
import { animated, useSpring } from '@react-spring/web'
import { NumberTicker } from './NumberTicker'
import load from '@/data/load.json'

/* ---------- CiteRight ---------- */
const CLAIMS = [
  { s: 'The answers are written by a small 3B model.', p: '“…answers questions about scientific papers with a small open model (Qwen2.5-3B-Instruct)…”', ok: true },
  { s: 'The checker was trained only on synthetic data.', p: '“900 synthetic pairs written with teacher models + 434 SciFact train pairs.”', ok: false },
  { s: 'If no sentence survives, it says so.', p: '“…if nothing is left, the system answers Not enough evidence.”', ok: true },
]
export function CiteDemo() {
  const [n, setN] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setInterval>>(undefined)
  const run = () => {
    clearInterval(timer.current)
    setN(0)
    timer.current = setInterval(() => setN((v) => { if (v >= CLAIMS.length) { clearInterval(timer.current); return v } return v + 1 }), 900)
  }
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { run(); o.disconnect() } }, { threshold: 0.5 })
    o.observe(ref.current!)
    return () => { o.disconnect(); clearInterval(timer.current) }
  }, [])
  return (
    <div className="demo cite" ref={ref}>
      <ol>
        {CLAIMS.map((c, i) => {
          const st = i < n ? (c.ok ? 'keep' : 'cut') : 'wait'
          return (
            <li key={c.s} className={st}>
              <p className="claim"><span>{c.s}</span> <sup>[{i + 1}]</sup></p>
              <p className="src">{c.p}</p>
              <b className="verdict">{st === 'wait' ? 'Checking' : c.ok ? 'Supported' : 'Removed'}</b>
            </li>
          )
        })}
      </ol>
      <div className="row"><button className="btn" onClick={run}>Check again</button><small>An example. The real checker needs a GPU.</small></div>
    </div>
  )
}

/* ---------- Load manager ---------- */
const Q: [string, string[]][] = [
  ['Energy', ['Energized', 'Drained', 'Exhausted']],
  ['Stress', ['Relaxed', 'Pressured', 'Overwhelmed']],
  ['Sleep', ['Restful', 'Restless', 'Deprived']],
  ['Work', ['Routine', 'Challenging', 'Intense']],
]
// Sliding selection, after Kokonut UI's smooth tab.
function Pick({ label, opts, v, set }: { label: string; opts: string[]; v: number; set: (n: number) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [r, setR] = useState({ left: 0, width: 0 })
  useLayoutEffect(() => {
    const m = () => { const b = box.current!.querySelectorAll('label')[v] as HTMLElement; setR({ left: b.offsetLeft, width: b.offsetWidth }) }
    m()
    const o = new ResizeObserver(m); o.observe(box.current!)
    return () => o.disconnect()
  }, [v])
  const s = useSpring({ ...r, config: { tension: 420, friction: 34 } })
  return (
    <fieldset className="pick"><legend>{label}</legend>
      <div ref={box}><animated.i style={s} />
        {opts.map((o, i) => <label key={o} className={i === v ? 'on' : ''}><input type="radio" name={label} checked={i === v} onChange={() => set(i)} />{o}</label>)}
      </div>
    </fieldset>
  )
}
export function LoadDemo() {
  const [w, setW] = useState([1, 1, 1, 1])
  const [lo, hi, score] = (load as Record<string, number[]>)[w.join('')]
  const s = useSpring({ left: `${lo}%`, width: `${hi - lo}%`, mid: `${score}%`, config: { tension: 210, friction: 26 } })
  const lost = hi - lo > 99
  return (
    <div className="demo load">
      {Q.map(([l, o], i) => <Pick key={l} label={l} opts={o} v={w[i]} set={(n) => setW(w.map((x, k) => (k === i ? n : x)))} />)}
      <div className="load-out" aria-live="polite">
        <strong><NumberTicker value={score} startValue={0} decimalPlaces={1} className="tick" /></strong>
        <p>{lost ? 'No rule is certain here, so it could be anything from 0 to 100.' : `Somewhere between ${Math.round(lo)} and ${Math.round(hi)}.`} <b>{score > 65 ? 'Move the deep work to tomorrow.' : score > 35 ? 'Keep one deep task today.' : 'Keep the full plan.'}</b></p>
      </div>
      <div className="bar" aria-hidden="true"><animated.i style={{ left: s.left, width: s.width }} /><animated.b style={{ left: s.mid }} /></div>
    </div>
  )
}

/* ---------- CombUCB1: a small, real run in the browser ---------- */
const K = 4
const TRUE = [[0.82, 0.35, 0.5, 0.2], [0.3, 0.42, 0.78, 0.55], [0.6, 0.74, 0.25, 0.4], [0.45, 0.2, 0.38, 0.7]]
const PERMS = (() => { const o: number[][] = []; const go = (a: number[], r: number[]) => (r.length ? r.forEach((x, i) => go([...a, x], [...r.slice(0, i), ...r.slice(i + 1)])) : o.push(a)); go([], [0, 1, 2, 3]); return o })()
const total = (p: number[], m: number[][]) => p.reduce((s, c, i) => s + m[i][c], 0)
const BEST = PERMS.reduce((a, b) => (total(b, TRUE) > total(a, TRUE) ? b : a))
type S = { t: number; n: number[][]; mu: number[][]; pick: number[] | null; regret: number }
const zero = (): S => ({ t: 0, n: TRUE.map((r) => r.map(() => 0)), mu: TRUE.map((r) => r.map(() => 0)), pick: null, regret: 0 })
export function step(s: S): S {
  const t = s.t + 1
  const ucb = s.mu.map((r, i) => r.map((m, j) => (s.n[i][j] ? Math.min(1, m + Math.sqrt((1.5 * Math.log(t)) / s.n[i][j])) : 2)))
  const pick = PERMS.reduce((a, b) => (total(b, ucb) > total(a, ucb) ? b : a))
  const n = s.n.map((r) => [...r]), mu = s.mu.map((r) => [...r])
  pick.forEach((c, i) => { const y = Math.random() < TRUE[i][c] ? 1 : 0; n[i][c]++; mu[i][c] += (y - mu[i][c]) / n[i][c] })
  return { t, n, mu, pick, regret: s.regret + total(BEST, TRUE) - total(pick, TRUE) }
}
export function BanditDemo() {
  const [s, setS] = useState(zero)
  const go = (k: number) => setS((v) => { let o = v; for (let i = 0; i < k; i++) o = step(o); return o })
  const Y = (i: number) => 40 + i * 76
  const found = s.pick && s.pick.join() === BEST.join()
  return (
    <div className="demo bandit">
      <svg viewBox="0 0 480 312" role="img" aria-label={`Four students matched to four colleges after ${s.t} rounds`}>
        {TRUE.map((r, i) => r.map((_, j) => {
          const on = s.pick?.[i] === j
          return <line key={`${i}${j}`} x1={104} y1={Y(i)} x2={376} y2={Y(j)} className={on ? 'on' : ''} strokeWidth={on ? 7 : 1.5 + 9 * (s.t ? s.n[i][j] / s.t : 0)} />
        }))}
        {[0, 1, 2, 3].map((i) => <g key={i}><circle cx={104} cy={Y(i)} r={13} /><rect x={363} y={Y(i) - 13} width={26} height={26} /><text x={80} y={Y(i) + 6} textAnchor="end">{['Ana', 'Bo', 'Cem', 'Dee'][i]}</text><text x={400} y={Y(i) + 6}>{['Arts', 'Law', 'Math', 'Bio'][i]}</text></g>)}
      </svg>
      <p className="note" aria-live="polite">{s.t === 0 ? 'It starts knowing nothing. Give it some rounds.' : `Round ${s.t}. ${found ? 'This is the best matching.' : 'Still exploring.'} Reward missed so far: ${s.regret.toFixed(1)}.`}</p>
      <div className="row"><button className="btn" onClick={() => go(1)}>1 round</button><button className="btn" onClick={() => go(200)}>200 rounds</button><button className="btn quiet" onClick={() => setS(zero())}>Start over</button></div>
    </div>
  )
}

/* ---------- Voice + gesture toolkit ---------- */
const START = { x: 60, y: 150, rot: 45, scale: 0.7 }
const GOAL = { x: 330, y: 76, rot: 0, scale: 1 }
export function GestureDemo() {
  const [p, setP] = useState(START)
  const [said, setSaid] = useState('')
  const drag = useRef<{ dx: number; dy: number } | null>(null)
  const svg = useRef<SVGSVGElement>(null)
  const [held, setHeld] = useState(false)
  const s = useSpring({ ...p, config: held ? { tension: 900, friction: 50 } : { tension: 220, friction: 20 } })
  const done = Math.hypot(p.x - GOAL.x, p.y - GOAL.y) < 24 && p.rot % 90 === 0 && p.scale === 1
  const at = (e: PointerEvent) => { const b = svg.current!.getBoundingClientRect(); return { x: ((e.clientX - b.left) / b.width) * 480, y: ((e.clientY - b.top) / b.height) * 270 } }
  const say = (t: string, f: (v: typeof START) => typeof START) => { setSaid(t); setP(f) }
  return (
    <div className="demo gesture">
      <svg ref={svg} viewBox="0 0 480 270" role="img" aria-label="A square to move into an outline"
        onPointerMove={(e) => { if (!drag.current) return; const a = at(e), d = drag.current; setP((v) => ({ ...v, x: Math.max(0, Math.min(390, a.x - d.dx)), y: Math.max(0, Math.min(180, a.y - d.dy)) })) }}
        onPointerUp={() => { drag.current = null; setHeld(false) }} onPointerCancel={() => { drag.current = null; setHeld(false) }}>
        <rect x={GOAL.x} y={GOAL.y} width={90} height={90} className="slot" />
        <animated.rect className={`piece ${done ? 'done' : ''}`} width={90} height={90} transform={s.x.to(() => `translate(${s.x.get()} ${s.y.get()}) rotate(${s.rot.get()} 45 45) translate(45 45) scale(${s.scale.get()}) translate(-45 -45)`)}
          onPointerDown={(e) => { const a = at(e); drag.current = { dx: a.x - p.x, dy: a.y - p.y }; setHeld(true); svg.current!.setPointerCapture(e.pointerId) }} />
      </svg>
      <p className="note" aria-live="polite">{done ? 'It fits.' : said ? `“${said}”` : 'Drag the square with your hand, or give it an order.'}</p>
      <div className="row">
        <button className="btn" onClick={() => say('Rotate left', (v) => ({ ...v, rot: v.rot - 45 }))}>“Rotate left”</button>
        <button className="btn" onClick={() => say('Bigger', (v) => ({ ...v, scale: 1 }))}>“Bigger”</button>
        <button className="btn" onClick={() => say('Put it there', (v) => ({ ...v, x: GOAL.x, y: GOAL.y }))}>“Put it there”</button>
        <button className="btn quiet" onClick={() => { setSaid(''); setP(START) }}>Reset</button>
      </div>
    </div>
  )
}

/* ---------- Yoga trainer ---------- */
// head, neck, hip, elbow L, hand L, elbow R, hand R, knee L, foot L, knee R, foot R
const POSES: [string, string, number[]][] = [
  ['Mountain', 'Tadasana', [200, 52, 200, 84, 200, 172, 176, 128, 170, 170, 224, 128, 230, 170, 190, 232, 188, 292, 210, 232, 212, 292]],
  ['Tree', 'Vrikshasana', [200, 62, 200, 94, 200, 176, 152, 62, 196, 12, 248, 62, 204, 12, 200, 234, 200, 292, 252, 208, 206, 226]],
  ['Warrior 1', 'Virabhadrasana I', [190, 78, 190, 110, 194, 190, 176, 66, 184, 24, 206, 66, 198, 24, 130, 216, 128, 292, 250, 242, 306, 292]],
  ['Warrior 2', 'Virabhadrasana II', [200, 78, 200, 110, 200, 192, 140, 112, 80, 112, 260, 112, 320, 112, 132, 216, 128, 292, 256, 242, 312, 292]],
  ['Chair', 'Utkatasana', [214, 84, 206, 114, 168, 192, 236, 84, 262, 48, 240, 88, 268, 54, 232, 216, 202, 292, 238, 218, 210, 292]],
]
export function YogaDemo() {
  const [i, setI] = useState(1)
  const s = useSpring({ j: POSES[i][2], config: { tension: 120, friction: 16 } })
  const bones = useMemo(() => [[1, 2], [1, 3], [3, 4], [1, 5], [5, 6], [2, 7], [7, 8], [2, 9], [9, 10]], [])
  return (
    <div className="demo yoga">
      <svg viewBox="40 0 320 306" role="img" aria-label={`Figure in ${POSES[i][0]} pose`}>
        <animated.path d={s.j.to((...j: number[]) => bones.map(([a, b]) => `M${j[a * 2]} ${j[a * 2 + 1]}L${j[b * 2]} ${j[b * 2 + 1]}`).join(''))} />
        <animated.circle r={20} cx={s.j.to((...j: number[]) => j[0])} cy={s.j.to((...j: number[]) => j[1])} />
        <line x1={60} x2={340} y1={301} y2={301} />
      </svg>
      <p className="note" aria-live="polite">{POSES[i][0]} pose, {POSES[i][1]}</p>
      <div className="row">{POSES.map((p, k) => <button key={p[0]} className={`btn ${k === i ? '' : 'quiet'}`} aria-pressed={k === i} onClick={() => setI(k)}>{p[0]}</button>)}</div>
    </div>
  )
}
