import type { CSSProperties, ReactNode } from 'react'
import { BEST, BONES, POSES, WHERE, WHO, step, zero } from '../components/Demos'
import { SETS, poly } from '../components/FuzzyHero'
import { DEV, HOME, PLAN } from '../components/Tariff'
import day from '@/data/day.json'
import { fade, mix, part, show, type Frame } from './engine'

export type Scene = {
  title: string; color: string; dark?: boolean; still: number
  caps: [string, number, number][]
  obj: ReactNode; frame: Frame
  flap: [string, string]; unit?: string; says: string; small: string
}
const v = (o: Record<string, string | number>) => o as CSSProperties
const EDGES = [0, 1, 2, 3, 4, 5].map((i) => <i key={i} className="c-edge" style={{ transform: `translateZ(${-(i + 1) * 2.1}px)` }} />)

/* ---------- CiteRight: a page comes apart ---------- */
const citeright: Scene = {
  title: 'CiteRight', color: '#ffb800', still: 0.49,
  caps: [['AI loves to cite papers.', 0.1, 0.2], ['So take every sentence apart.', 0.215, 0.365], ['Does the source really say that?', 0.38, 0.545], ['If not, the sentence goes.', 0.56, 0.665]],
  flap: ['63', '83'], unit: '%', says: 'of questions with no answer now get an honest “I don’t know”.',
  small: 'It was 63% before. The price: it also refuses 53% of the questions it could have answered, up from 31%.',
  obj: (
    <div className="o-obj c-page">{EDGES}
      <div className="c-sheet" />{[1, 2, 3].map((i) => <i key={i} className={`c-hole r${i}`} />)}
      <p className="c-q">How does CiteRight work?</p>
      <p className="c-s r1"><b>The answers come from a small 3B model.</b></p>
      <p className="c-s r2"><b>The checker was trained only on synthetic data.</b></p>
      <p className="c-s r3" data-flood><b>If no sentence survives, it says so.</b></p>
      <p className="c-src r1">Answers questions about papers with a small open model, Qwen2.5-3B.<b>Says the same</b></p>
      <p className="c-src r2 no">900 synthetic pairs, plus 434 pairs written by experts.<b>Says something else</b></p>
      <p className="c-src r3">If nothing is left, the system answers “Not enough evidence.”<b>Says the same</b></p>
      <i className="c-beam" />
    </div>),
  frame(p, { W, phone, q, cam }) {
    const open = part(p, 0, 0.17), lift = part(p, 0.2, 0.32) * (1 - part(p, 0.62, 0.72)), flat = part(p, 0.6, 0.74), far = part(p, 0.22, 0.32)
    cam({ x: phone ? 0 : (0.34 - 0.23 * far) * part(p, 0.1, 0.2) * (1 - flat), y: mix(0.5, 0, open) + lift * 0.07, z: mix(-1.45, phone ? -0.5 : -0.2, open) - (phone ? 0 : 0.21 * far * (1 - flat)) + 0.68 * part(p, 0.74, 0.84), rx: mix(mix(84, 50, open), 0, flat), rz: (mix(-52, -30, open) + 10 * part(p, 0.2, 0.6)) * (1 - flat) })
    const at = mix(-0.06, 1.3, part(p, 0.38, 0.56)), [beam] = q('.c-beam')
    fade(beam, show(p, 0.37, 0.57, 0.03)); beam.style.transform = `translate3d(0,${at * W * 1.066 - W * 0.5}px,0) rotateX(-90deg)`
    const gone = part(p, 0.53, 0.66), close = part(p, 0.66, 0.74), R = q('.c-src'), H = q('.c-hole')
    q('.c-s').forEach((s, i) => {
      const hit = part(at, [0.16, 0.44, 0.72][i], [0.36, 0.64, 0.92][i]), z = 1.5 + lift * W * (0.36 - i * 0.11)
      s.style.setProperty('--k', String(hit))
      if (i === 1) { s.style.opacity = String(1 - part(gone, 0.55, 1)); s.style.transform = `translate3d(${gone * W * 0.9}px,${gone * W * -0.35}px,${z + gone * W * 1.5}px) rotateZ(${gone * 46}deg) rotateY(${gone * 30}deg)` }
      else s.style.transform = `translate3d(0,${i === 2 ? -close * W * 0.31 : 0}px,${z}px)`
      H[i].style.opacity = String(lift)
      const r = part(p, 0.24 + i * 0.018, 0.34 + i * 0.018) * (1 - part(p, 0.57, 0.64))
      fade(R[i], r); R[i].style.transform = `translate3d(${mix(-W * 0.3, 0, r)}px,0,${z}px)`; (R[i].lastElementChild as HTMLElement).style.opacity = String(part(hit, 0.6, 1))
    })
  },
}

/* ---------- Matching bandits: a board that learns ---------- */
// A real run of the algorithm with fixed luck, so scrolling back shows the same history.
export const RUN = (() => { let seed = 7; const rnd = () => ((seed = (seed * 16807) % 2147483647) / 2147483647); let s = zero(); const o = [s]; for (let t = 1; t <= 640; t++) { s = step(s, rnd); if (t % 8 === 0) o.push(s) } return o })()
const ROW = [0.04, 0.3, 0.56, 0.82], TH = 0.14
const PAIRS = [0, 1, 2, 3].flatMap((i) => [0, 1, 2, 3].map((j) => [i, j] as const))
const matching: Scene = {
  title: 'Matching\nbandits', color: '#ff5038', still: 0.68,
  caps: [['Nobody knows yet who fits where.', 0.1, 0.25], ['So it tries everyone, and keeps score.', 0.27, 0.44], ['Weak matches fade.', 0.46, 0.58], ['Good ones stay.', 0.6, 0.74]],
  flap: ['24', '01'], says: 'There are 24 ways to match four people. One is best, and it finds it by trying.',
  small: 'The lines you saw are a real run of the algorithm, CombUCB1, over 640 rounds.',
  obj: (
    <div className="o-obj m-board">{EDGES}<div className="m-top" />
      {PAIRS.map(([i, j]) => <i key={`${i}${j}`} className={`m-line ${BEST[i] === j ? 'best' : ''}`} {...(i === 0 && BEST[0] === j ? { 'data-flood': '' } : {})} />)}
      {ROW.map((y, i) => <b key={i} className="m-tile" style={{ top: `${y * 100}%`, left: '3%' }}>{WHO[i]}</b>)}
      {ROW.map((y, i) => <b key={i} className="m-tile to" style={{ top: `${y * 100}%`, right: '3%' }}>{WHERE[i]}</b>)}
    </div>),
  frame(p, { W, phone, q, cam }) {
    const open = part(p, 0, 0.17), flat = part(p, 0.6, 0.76), turn = part(p, 0.14, 0.6)
    cam({ x: phone ? 0 : 0.2 * part(p, 0.1, 0.2) * (1 - flat), y: mix(0.42, 0, open), z: mix(-1.2, phone ? -0.34 : -0.14, open) + 0.3 * part(p, 0.74, 0.84), rx: mix(mix(82, 56, open), 0, flat), rz: (mix(40, 26, open) - 52 * turn) * (1 - flat) })
    const s = RUN[Math.round(mix(0, RUN.length - 1, part(p, 0.26, 0.64)))], H = W * 0.78, last = part(p, 0.52, 0.66), wake = part(p, 0.16, 0.26)
    q('.m-line').forEach((e, n) => {
      const [i, j] = PAIRS[n], y0 = (ROW[i] + TH / 2) * H, dy = (ROW[j] + TH / 2) * H - y0, dx = W * 0.44, share = s.t ? s.n[i][j] / s.t : 0, best = BEST[i] === j, now = s.pick?.[i] === j
      const keep = best ? 1 : 1 - last, h = best ? mix(share, 0.8, last) : share
      e.style.transform = `translate3d(${W * 0.28}px,${y0}px,${2 + h * W * 0.085 * (1 - flat)}px) rotateZ(${Math.atan2(dy, dx)}rad) scale(${(Math.hypot(dx, dy) / (W * 0.44)) * wake},${0.1 + h * 1.1})`
      fade(e, keep * mix(0.34, 1, Math.min(1, h * 1.7))); e.style.background = best && last > 0.5 ? '#ff5038' : now ? '#ff5038' : '#120d22'
    })
    const up = part(p, 0.1, 0.24) * (1 - flat); q('.m-tile').forEach((e, i) => { e.style.transform = `translateZ(${3 + W * (0.06 + 0.02 * (i % 4)) * up}px)` })
  },
}

/* ---------- Voice and hands: a cube that listens ---------- */
const FACES = ['rotateY(0deg)', 'rotateY(90deg)', 'rotateY(180deg)', 'rotateY(-90deg)', 'rotateX(90deg)', 'rotateX(-90deg)']
const Cube = ({ cls }: { cls: string }) => <div className={`v-cube ${cls}`}>{FACES.map((f, i) => <i key={f} className={`f${i}`} style={{ transform: `${f} translateZ(calc(var(--c)/2))` }} {...(cls === 'solid' && !i ? { 'data-flood': '' } : {})} />)}</div>
const voice: Scene = {
  title: 'Voice\nand hands', color: '#4f2bd6', dark: true, still: 0.46,
  caps: [['No mouse. Point, and talk.', 0.1, 0.22], ['“Rotate left.”', 0.24, 0.36], ['“Bigger.”', 0.385, 0.48], ['“Put it there.”', 0.505, 0.66]],
  flap: ['THIS', 'THERE'], says: 'The hard part is working out what “this” and “there” were.',
  small: 'It joins what you say with where you point, at the moment you say it.',
  obj: <div className="o-obj v-room"><div className="v-floor" /><Cube cls="wire" /><Cube cls="solid" /><i className="v-ring" /></div>,
  frame(p, { W, phone, q, cam }) {
    const open = part(p, 0, 0.17), flat = part(p, 0.68, 0.78)
    cam({ x: phone ? 0 : 0.2 * part(p, 0.1, 0.2) * (1 - flat), y: mix(0.34, -0.03, open) * (1 - flat), z: mix(-1.2, phone ? -0.42 : -0.3, open) + 0.4 * part(p, 0.74, 0.84), rx: mix(mix(-6, -24, open), 0, flat), ry: mix(mix(58, 30, open) - 48 * part(p, 0.18, 0.66), 0, flat) })
    const turn = part(p, 0.25, 0.35), big = part(p, 0.39, 0.47), go = part(p, 0.52, 0.66), hop = Math.sin(go * Math.PI)
    const at = { x: mix(-0.3, 0.3, go) * (1 - flat), z: mix(0.12, -0.16, go) }, size = mix(0.62, 1, big)
    const [wire] = q('.wire'), [solid] = q('.solid'), [ring] = q('.v-ring')
    wire.style.transform = `translate3d(${0.3 * (1 - flat) * W}px,${0.02 * W}px,${-0.16 * W}px)`; q('.wire i').forEach((f) => fade(f, part(p, 0.12, 0.2) * (1 - part(p, 0.66, 0.72))))
    solid.style.transform = `translate3d(${at.x * W}px,${(0.19 - 0.17 * size - hop * 0.24) * W}px,${at.z * W}px) rotateY(${mix(38, 0, turn) + 360 * go}deg) rotateX(${hop * -18}deg) scale3d(${size},${size},${size})`
    // the ring is the pointing hand: first "this", then "there"
    const point = part(p, 0.47, 0.53); ring.style.transform = `translate3d(${mix(-0.3, 0.3, point) * W}px,${0.185 * W}px,${mix(0.12, -0.16, point) * W}px) rotateX(90deg) scale(${mix(0.86, 1.1, point) + 0.06 * Math.sin(p * 130)})`; fade(ring, show(p, 0.13, 0.57))
  },
}

/* ---------- Tariff scheduler: a skyline of prices ---------- */
const HALF = Array.from({ length: 48 }, (_, i) => (day[i * 2] + day[i * 2 + 1]) / 2), TOP = Math.max(...HALF)
const tariff: Scene = {
  title: 'Tariff\nscheduler', color: '#ffb800', still: 0.64,
  caps: [['Electricity gets a new price every 15 minutes.', 0.1, 0.25], ['At six, everyone comes home.', 0.27, 0.4], ['Too much at once. Lights out.', 0.415, 0.53], ['So move it to the cheap hours.', 0.55, 0.72]],
  flap: ['11.13', ' 5.75'], says: 'francs for the day, instead of 11.13 when it all starts in the evening.',
  small: 'For a car, a heat pump and the laundry on a simulated winter day. The plan comes from the real scheduler.',
  obj: (
    <div className="o-obj t-plot"><div className="t-floor" />
      {HALF.map((h, i) => <div key={i} className="t-bar" style={v({ left: `${(i / 48) * 100}%`, '--h': h / TOP })}><i className="front" /><i className="side" /><i className="roof" /></div>)}
      {DEV.map((d, i) => <div key={d.name} className="t-dev" style={v({ width: `${(d.len / 96) * 100}%`, '--i': i })}><i className="front" /><i className="side" /><i className="roof" {...(!i ? { 'data-flood': '' } : {})} /><b>{d.name}</b></div>)}
      {[0, 6, 12, 18, 24].map((h) => <span key={h} className="t-hour" style={{ left: `${(h / 24) * 100}%` }}>{h}:00</span>)}
    </div>),
  frame(p, { W, phone, q, cam }) {
    const open = part(p, 0, 0.17), flat = part(p, 0.68, 0.79)
    const rz = (mix(-46, -30, open) + 54 * part(p, 0.2, 0.68)) * (1 - flat); q('.t-plot')[0].classList.toggle('turn', rz > 0)
    cam({ x: phone ? 0 : 0.17 * part(p, 0.1, 0.2) * (1 - flat), y: mix(mix(0.34, phone ? 0.06 : 0, open), -0.06, flat), z: mix(-1, -0.34, open) + 0.26 * part(p, 0.74, 0.84), rx: mix(mix(80, 62, open), 0, flat), rz })
    const move = part(p, 0.55, 0.67), drop = part(p, 0.27, 0.36), at = HOME.map((h, i) => mix(h, PLAN[i], move)), red = p > 0.41 && move < 0.5
    q('.t-bar').forEach((b, i) => {
      const s = i * 2 + 1, n = drop > 0.9 ? DEV.reduce((c, d, k) => c + (s > at[k] && s < at[k] + d.len ? 1 : 0), 0) : 0, cls = n > 1 && red ? 'bad' : n ? 'on' : ''
      if (b.dataset.c !== cls) { b.dataset.c = cls; b.className = `t-bar ${cls}` }
      b.style.transform = `scale3d(1,1,${Math.max(0.01, part(p, 0.03 + i * 0.0021, 0.12 + i * 0.0021) * (1 - 0.97 * flat))})`
    })
    q('.t-dev').forEach((e, i) => { const d = part(p, 0.27 + i * 0.02, 0.34 + i * 0.02); e.classList.toggle('bad', red); fade(e, +(d > 0)); e.style.transform = `translate3d(${(at[i] / 96) * W}px,0,${(1 - d) * W * 0.9 + Math.sin(move * Math.PI) * W * 0.07 * (i + 1)}px)` })
    fade(q('.o-dim')[0], show(p, 0.425, 0.52, 0.02) * 0.74)
  },
}

/* ---------- Load manager: words are ranges, made of glass ---------- */
const load: Scene = {
  title: 'Load\nmanager', color: '#ff5038', still: 0.44,
  caps: [['“Rate your stress from 1 to 10.” Strange question.', 0.1, 0.22], ['People say “drained”.', 0.24, 0.36], ['A word is not a point. It covers a range.', 0.38, 0.52], ['So the answer is a range too.', 0.54, 0.7]],
  flap: ['00.0', '69.5'], says: 'out of 100, for a day that feels drained, pressured, restless and challenging.',
  small: 'Somewhere between 49 and 90, so the deep work moves to tomorrow. Both numbers come from its real engine.',
  obj: (
    <div className="o-obj l-room">
      {SETS.map((s) => <div key={s.word} className={`l-glass set ${s.word}`}><svg viewBox="0 0 1000 300" preserveAspectRatio="none"><path className="loose" d={poly(s.loose)} /><path className="strict" d={poly(s.strict)} /></svg><b>{s.word}</b></div>)}
      <i className="l-blade" /><b className="l-tag" data-flood>64</b>
    </div>),
  frame(p, { W, phone, q, cam }) {
    const open = part(p, 0, 0.17), flat = part(p, 0.55, 0.72), apart = part(p, 0.12, 0.28) * (1 - flat)
    cam({ x: phone ? 0 : 0.14 * part(p, 0.1, 0.2) * (1 - flat), y: mix(0.3, -0.04, open), z: mix(-1.1, phone ? -0.95 : -0.42, open) + 0.2 * part(p, 0.74, 0.84), rx: mix(mix(-4, -20, open), 0, flat), ry: mix(mix(-64, -46, open) + 84 * part(p, 0.2, 0.55), 0, flat) })
    q('.l-glass').forEach((g, i) => { const on = part(p, 0.02 + i * 0.03, 0.12 + i * 0.03); g.style.transform = `translate3d(0,${(1 - on) * W * 0.2}px,${(i - 1) * W * 0.34 * apart}px)`; fade(g, mix(0.35, 1, on)); })
    const x = mix(0.06, 0.64, part(p, 0.36, 0.52)), b = part(p, 0.34, 0.38), [blade] = q('.l-blade'), [tag] = q('.l-tag')
    blade.style.transform = `translate3d(${(x - 0.5) * W}px,0,0) rotateY(90deg) scaleX(${mix(0.02, 1, apart)})`; fade(blade, b)
    tag.style.transform = `translate3d(${(x - 0.5) * W}px,0,${W * 0.37 * apart + 4}px)`; fade(tag, b); const n = String(Math.round(x * 100)); if (tag.textContent !== n) tag.textContent = n
  },
}

/* ---------- Yoga trainer: one body, five poses ---------- */
const STEP = [0.1, 0.235, 0.37, 0.505, 0.64]
const yoga: Scene = {
  title: 'Yoga\ntrainer', color: '#ffb800', still: 0.2,
  caps: POSES.map(([n, s], i) => [`${n}. ${s}.`, STEP[i], STEP[i] + 0.128]),
  flap: ['1 POSE', '5 POSES'], says: 'taught one step at a time, with a practice mode to follow along.',
  small: 'The figure you moved is drawn from the same five poses the site teaches.',
  obj: <div className="o-obj y-room"><div className="y-mat" data-flood /><svg className="y-shadow" viewBox="40 0 320 306"><use href="#body" /></svg><div className="y-body"><svg viewBox="40 0 320 306"><g id="body"><path /><circle r="20" /></g></svg></div></div>,
  frame(p, { phone, q, cam }) {
    const open = part(p, 0, 0.17), flat = part(p, 0.74, 0.82)
    cam({ x: phone ? 0 : 0.3 * part(p, 0.1, 0.2) * (1 - flat), y: mix(0.3, -0.03, open), z: mix(-1, phone ? -0.34 : -0.3, open) + 0.3 * flat, rx: mix(-8, -16, open) - 30 * flat, ry: mix(-46, 34, part(p, 0.05, 0.76)) * (1 - flat) })
    let a = 0, t = 0; STEP.forEach((s, i) => { if (i && p > s - 0.045) { a = i - 1; t = part(p, s - 0.045, s + 0.022) } })
    const A = POSES[a][2], B = POSES[Math.min(a + 1, 4)][2], j = A.map((x, i) => mix(x, B[i], t)), [body] = q('.y-body')
    body.querySelector('path')!.setAttribute('d', BONES.map(([m, n]) => `M${j[m * 2].toFixed(1)} ${j[m * 2 + 1].toFixed(1)}L${j[n * 2].toFixed(1)} ${j[n * 2 + 1].toFixed(1)}`).join(''))
    const c = body.querySelector('circle')!; c.setAttribute('cx', String(j[0])); c.setAttribute('cy', String(j[1]))
    fade(body, 1 - part(p, 0.79, 0.83)); q('.y-shadow')[0].style.opacity = String(0.2 * (1 - flat))
  },
}

export const SCENES: Record<string, Scene> = { citeright, matching, voice, tariff, load, yoga }
