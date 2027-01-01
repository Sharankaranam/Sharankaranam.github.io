import { useEffect, useRef, useState, type PointerEvent } from 'react'
import { animated, useSpring } from '@react-spring/web'
import { NumberTicker } from './NumberTicker'
import load from '@/data/load.json'

/** True on wide screens. Starts true so the prerendered page matches. */
function useWide() {
  const [w, set] = useState(true)
  useEffect(() => {
    const m = matchMedia('(min-width:900px)'), f = () => set(m.matches)
    f(); m.addEventListener('change', f); return () => m.removeEventListener('change', f)
  }, [])
  return w
}

/* ---------- CiteRight: an answer being marked up ---------- */
const CLAIMS = [
  { s: 'The answers come from a small 3B model.', p: 'Answers questions about scientific papers with a small open model (Qwen2.5-3B-Instruct).', ok: true },
  { s: 'The checker was trained only on synthetic data.', p: '900 synthetic pairs written with teacher models + 434 SciFact train pairs.', ok: false },
  { s: 'If no sentence survives, it says so.', p: 'If nothing is left, the system answers “Not enough evidence.”', ok: true },
]
export function CiteDemo() {
  const [n, setN] = useState(0)
  const ref = useRef<HTMLDivElement>(null)
  const timer = useRef<ReturnType<typeof setInterval>>(undefined)
  const run = () => {
    clearInterval(timer.current)
    setN(0)
    timer.current = setInterval(() => setN((v) => { if (v >= CLAIMS.length) { clearInterval(timer.current); return v } return v + 1 }), 1100)
  }
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { run(); o.disconnect() } }, { threshold: 0.3 })
    o.observe(ref.current!)
    return () => { o.disconnect(); clearInterval(timer.current) }
  }, [])
  const st = (i: number) => (i < n ? (CLAIMS[i].ok ? 'keep' : 'cut') : i === n ? 'now' : 'wait')
  return (
    <div className="demo sheet" ref={ref}>
      <div className="ans">
        <p className="q">How does CiteRight work?</p>
        <p className="a">{CLAIMS.map((c, i) => <span key={c.s}><span className={`cl ${st(i)}`}>{c.s}</span><sup>{i + 1}</sup> </span>)}</p>
        <div className="row"><button className="btn" onClick={run}>Check it again</button><small>{n < 3 ? 'Checking each sentence against its source.' : 'One sentence removed. Its source says something else.'}</small></div>
      </div>
      <ol className="srcs">{CLAIMS.map((c, i) => <li key={c.p} className={st(i)}><p>{c.p}</p><b>{i < n ? (c.ok ? 'Says the same' : 'Says something else') : i === n ? 'Reading' : ' '}</b></li>)}</ol>
    </div>
  )
}
export function CiteResults() {
  return (
    <div className="res">
      <h3>It got better at saying “I don’t know”. Sometimes too good.</h3>
      <dl>
        <div><dt>Questions the paper can’t answer, and it says so</dt><dd><span>63%</span> <b>83%</b></dd><i><u style={{ width: '63%' }} /><s style={{ width: '83%' }} /></i></div>
        <div><dt>Questions it could have answered, but refused</dt><dd><span>31%</span> <b>53%</b></dd><i><u style={{ width: '31%' }} /><s style={{ width: '53%' }} /></i></div>
      </dl>
      <p>Before and after adding the checker, on 100 questions from QASPER. 30 of them have no answer.</p>
    </div>
  )
}

/* ---------- Load manager: the form is a sentence ---------- */
const Q = [
  ['How you feel', ['Energized', 'Drained', 'Exhausted']],
  ['Stress', ['Relaxed', 'Pressured', 'Overwhelmed']],
  ['Sleep', ['Restful', 'Restless', 'Deprived']],
  ['Work', ['Routine', 'Challenging', 'Intense']],
] as const
export function LoadDemo() {
  const [w, setW] = useState([1, 1, 1, 1])
  const [lo, hi, score] = (load as Record<string, number[]>)[w.join('')]
  const s = useSpring({ left: `${lo}%`, width: `${hi - lo}%`, mid: `${score}%`, config: { tension: 210, friction: 26 } })
  const lost = hi - lo > 99
  const pick = (i: number) => (
    <span className="word"><b aria-hidden="true">{Q[i][1][w[i]].toLowerCase()}</b>
      <select aria-label={Q[i][0]} value={w[i]} onChange={(e) => setW(w.map((x, k) => (k === i ? +e.target.value : x)))}>{Q[i][1].map((o, k) => <option key={o} value={k}>{o.toLowerCase()}</option>)}</select>
    </span>
  )
  return (
    <div className="demo say">
      <p className="sentence">Today I feel {pick(0)} and <span className="nb">{pick(1)},</span> my sleep was <span className="nb">{pick(2)},</span> and the work is <span className="nb">{pick(3)}.</span></p>
      <p className="hint">Change any underlined word.</p>
      <div className="score" aria-live="polite">
        <strong><NumberTicker value={score} startValue={0} decimalPlaces={1} className="tick" /></strong>
        <div><p><b>{score > 65 ? 'Move the deep work to tomorrow.' : score > 35 ? 'Keep one deep task today.' : 'Keep the full plan.'}</b></p><p>{lost ? 'No rule is certain here. It could be anything from 0 to 100.' : `The load is somewhere between ${Math.round(lo)} and ${Math.round(hi)} out of 100.`}</p></div>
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
const WHO = ['Ana', 'Bo', 'Cem', 'Dee'], WHERE = ['Arts', 'Law', 'Math', 'Bio']
export function BanditDemo() {
  const [s, setS] = useState(zero)
  const wide = useWide()
  const go = (k: number) => setS((v) => { let o = v; for (let i = 0; i < k; i++) o = step(o); return o })
  const g = wide ? { w: 1320, h: 470, x1: 268, x2: 1040, f: 76, gap: 116, y: 62 } : { w: 360, h: 300, x1: 92, x2: 262, f: 29, gap: 72, y: 40 }
  const Y = (i: number) => g.y + i * g.gap
  const found = s.pick && s.pick.join() === BEST.join()
  return (
    <div className="demo bandit">
      <svg viewBox={`0 0 ${g.w} ${g.h}`} role="img" aria-label={`Four students matched to four colleges after ${s.t} rounds`}>
        {TRUE.map((r, i) => r.map((_, j) => { const on = s.pick?.[i] === j; return <line key={`${i}${j}`} x1={g.x1} y1={Y(i)} x2={g.x2} y2={Y(j)} className={on ? 'on' : ''} strokeWidth={on ? (wide ? 15 : 7) : (wide ? 2 : 1.4) + (wide ? 26 : 11) * (s.t ? s.n[i][j] / s.t : 0)} /> }))}
        {[0, 1, 2, 3].map((i) => <g key={i}><text x={g.x1 - g.f * 0.34} y={Y(i) + g.f * 0.32} textAnchor="end" fontSize={g.f}>{WHO[i]}</text><text x={g.x2 + g.f * 0.34} y={Y(i) + g.f * 0.32} fontSize={g.f}>{WHERE[i]}</text></g>)}
      </svg>
      <div className="ctl">
        <div className="row"><button className="btn" onClick={() => go(1)}>1 round</button><button className="btn" onClick={() => go(200)}>200 rounds</button><button className="btn quiet" onClick={() => setS(zero())}>Start over</button></div>
        <p className="note" aria-live="polite">{s.t === 0 ? 'It starts knowing nothing. Give it some rounds.' : `Round ${s.t}. ${found ? 'This is the best matching.' : 'Still exploring.'} Reward missed so far: ${s.regret.toFixed(1)}.`}</p>
      </div>
    </div>
  )
}

/* ---------- Voice and hands: the whole section is the table ---------- */
export function GestureStage() {
  const box = useRef<HTMLDivElement>(null)
  const [z, setZ] = useState({ w: 1440, h: 760 })
  useEffect(() => { const f = () => setZ({ w: box.current!.clientWidth, h: box.current!.clientHeight }); f(); const o = new ResizeObserver(f); o.observe(box.current!); return () => o.disconnect() }, [])
  const wide = z.w >= 900, d = wide ? 190 : 104
  const START = wide ? { x: z.w * 0.55, y: z.h - d - 110 } : { x: 34, y: z.h - d - 54 }
  const GOAL = wide ? { x: z.w - d - 130, y: 120 } : { x: z.w - d - 34, y: z.h - d - 170 }
  const [p, setP] = useState<{ x: number; y: number } | null>(null)
  const [rot, setRot] = useState(45)
  const [big, setBig] = useState(false)
  const [said, setSaid] = useState('')
  const [held, setHeld] = useState(false)
  const drag = useRef<{ dx: number; dy: number } | null>(null)
  const at = p ?? START
  const s = useSpring({ x: at.x, y: at.y, rot, k: big ? 1 : 0.68, config: held ? { tension: 900, friction: 50 } : { tension: 200, friction: 21 } })
  const done = Math.hypot(at.x - GOAL.x, at.y - GOAL.y) < 30 && rot % 90 === 0 && big
  const pt = (e: PointerEvent) => { const b = box.current!.getBoundingClientRect(); return { x: e.clientX - b.left, y: e.clientY - b.top } }
  const end = () => { drag.current = null; setHeld(false) }
  return (
    <>
      <div className="desk" ref={box}>
        <div className="slot" style={{ left: GOAL.x, top: GOAL.y, width: d, height: d }} />
        <animated.div className={`piece ${done ? 'done' : ''}`} role="img" aria-label="A square to fit into the outline" style={{ width: d, height: d, x: s.x, y: s.y, rotate: s.rot, scale: s.k }}
          onPointerDown={(e) => { const a = pt(e); drag.current = { dx: a.x - at.x, dy: a.y - at.y }; setHeld(true); (e.currentTarget as HTMLElement).setPointerCapture(e.pointerId) }}
          onPointerMove={(e) => { if (!drag.current) return; const a = pt(e); setP({ x: Math.max(0, Math.min(z.w - d, a.x - drag.current.dx)), y: Math.max(0, Math.min(z.h - d, a.y - drag.current.dy)) }) }}
          onPointerUp={end} onPointerCancel={end} />
      </div>
      <div className="demo orders">
        <p className="note" aria-live="polite">{done ? 'It fits.' : said ? `“${said}”` : 'Drag the square with your hand, or give it an order.'}</p>
        <div className="row">
          <button className="btn" onClick={() => { setSaid('Rotate left'); setRot(rot - 45) }}>“Rotate left”</button>
          <button className="btn" onClick={() => { setSaid('Bigger'); setBig(true) }}>“Bigger”</button>
          <button className="btn" onClick={() => { setSaid('Put it there'); setP(GOAL) }}>“Put it there”</button>
          <button className="btn quiet" onClick={() => { setSaid(''); setP(null); setRot(45); setBig(false) }}>Reset</button>
        </div>
      </div>
    </>
  )
}

/* ---------- Yoga trainer: the five poses in a row ---------- */
// head, neck, hip, elbow L, hand L, elbow R, hand R, knee L, foot L, knee R, foot R
const POSES: [string, string, number[]][] = [
  ['Mountain', 'Tadasana', [200, 52, 200, 84, 200, 172, 176, 128, 170, 170, 224, 128, 230, 170, 190, 232, 188, 292, 210, 232, 212, 292]],
  ['Tree', 'Vrikshasana', [200, 62, 200, 94, 200, 176, 152, 62, 196, 12, 248, 62, 204, 12, 200, 234, 200, 292, 252, 208, 206, 226]],
  ['Warrior 1', 'Virabhadrasana I', [190, 78, 190, 110, 194, 190, 176, 66, 184, 24, 206, 66, 198, 24, 130, 216, 128, 292, 250, 242, 306, 292]],
  ['Warrior 2', 'Virabhadrasana II', [200, 78, 200, 110, 200, 192, 140, 112, 80, 112, 260, 112, 320, 112, 132, 216, 128, 292, 256, 242, 312, 292]],
  ['Chair', 'Utkatasana', [214, 84, 206, 114, 168, 192, 236, 84, 262, 48, 240, 88, 268, 54, 232, 216, 202, 292, 238, 218, 210, 292]],
]
const BONES = [[1, 2], [1, 3], [3, 4], [1, 5], [5, 6], [2, 7], [7, 8], [2, 9], [9, 10]]
export function YogaDemo() {
  return (
    <ul className="poses">{POSES.map(([name, sk, j]) => (
      <li key={name}>
        <svg viewBox="64 0 272 302" aria-hidden="true"><path d={BONES.map(([a, b]) => `M${j[a * 2]} ${j[a * 2 + 1]}L${j[b * 2]} ${j[b * 2 + 1]}`).join('')} /><circle r={20} cx={j[0]} cy={j[1]} /></svg>
        <p><b>{name}</b>{sk}</p>
      </li>))}</ul>
  )
}
