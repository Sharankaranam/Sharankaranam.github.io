import { useEffect, useLayoutEffect, useRef, useState, type CSSProperties } from 'react'
import { Mark, MarkerText } from './kokonutui/marker-text'
import SplitFlapText from './kokonutui/split-flap-text'
import { PROJECTS } from '../projects'
import { startFilm } from './engine'
import { SCENES } from './scenes'

const LIMIT = 0.675
// Real answers from the evaluation: the sentences are the model's own, the scores are the checker's
// (data/human_labels and results/benchmarks/bench_scores/qasper_human__qwen_lora_v2_4bit.json).
export const REAL = [
  { tab: 'Kept', ask: 'Which news sources do the transcripts come from?', lines: [
    { said: 'The transcripts come from National Public Radio (NPR).', score: 0.992, why: 'The cited passage names NPR as the source.' }] },
  { tab: 'One removed', ask: 'What baselines did they compare with?', lines: [
    { said: 'They compared with baseline models based on the perplexity per word on the test set.', score: 0.972, why: 'The cited passage describes exactly this comparison.' },
    { said: 'They also compared with LSTM-RNN in terms of modelling sequential dependency.', score: 0.107, why: 'The passage compares LSTM-RNN with another kind of network, not with their own model.' }] },
  { tab: 'Nothing left', ask: 'With how many languages do they experiment in the multilingual setup?', lines: [
    { said: 'They experiment with 15 languages in the multilingual setup.', score: 0, why: 'The cited passage talks about a wider range of languages, but never says how many.' }] },
]

function Answer({ x, on }: { x: (typeof REAL)[number]; on: boolean }) {
  const [n, setN] = useState(0)
  useEffect(() => { if (!on || n > x.lines.length) return; const t = setTimeout(() => setN(n + 1), n ? 1500 : 500); return () => clearTimeout(t) }, [n, on, x])
  const kept = x.lines.filter((l) => l.score >= LIMIT)
  return (
    <div className="card">
      <p className="ask">{x.ask}</p>
      {x.lines.map((l, i) => {
        const keep = l.score >= LIMIT, done = n > i
        return (
          <div key={l.said} className={`line ${done ? (keep ? 'keep' : 'cut') : ''}`}>
            <MarkerText as="p" className="said" show={done}><Mark type={keep ? 'highlight' : 'strike'} color={keep ? '#ffb800' : '#e0361f'} strokeWidth={keep ? undefined : 5}>{l.said}</Mark></MarkerText>
            <p className="why">{l.why}</p>
            <div className="mark"><SplitFlapText text={done ? l.score.toFixed(3) : '0.000'} /><small>{done ? (keep ? 'Supported' : 'Not supported') : 'Checking'}</small></div>
          </div>
        )
      })}
      <p className={`final ${n > x.lines.length ? '' : 'wait'}`}>The reader sees <b>{kept.length ? kept.map((l) => l.said).join(' ') : '“Not enough evidence.”'}</b></p>
    </div>
  )
}

/** Sliding pill after Watermelon UI's continuous tabs, moved with plain CSS instead of a motion library. */
function Tabs({ at, set }: { at: number; set: (i: number) => void }) {
  const box = useRef<HTMLDivElement>(null)
  const [r, setR] = useState({ x: 6, w: 0 })
  useLayoutEffect(() => {
    const m = () => { const b = box.current!.querySelectorAll('button')[at]; setR({ x: b.offsetLeft, w: b.offsetWidth }) }
    m(); const o = new ResizeObserver(m); o.observe(box.current!); return () => o.disconnect()
  }, [at])
  return (
    <div className="tabs" role="tablist" aria-label="Real answers" ref={box}
      onKeyDown={(e) => { const d = e.key === 'ArrowRight' ? 1 : e.key === 'ArrowLeft' ? -1 : 0; if (!d) return; const i = (at + d + REAL.length) % REAL.length; set(i); box.current!.querySelectorAll('button')[i].focus() }}>
      <i style={{ transform: `translateX(${r.x}px)`, width: r.w }} />
      {REAL.map((x, i) => <button key={x.tab} role="tab" aria-selected={i === at} aria-controls="answer" tabIndex={i === at ? 0 : -1} onClick={() => set(i)}>{x.tab}</button>)}
    </div>
  )
}

function RealAnswers() {
  const box = useRef<HTMLDivElement>(null)
  const [at, setAt] = useState(0)
  const [seen, setSeen] = useState(false)
  useEffect(() => {
    const o = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setSeen(true); o.disconnect() } }, { rootMargin: '0px 0px -45% 0px' })
    o.observe(box.current!); return () => o.disconnect()
  }, [])
  return (
    <div className="real">
      <Tabs at={at} set={setAt} />
      <div id="answer" role="tabpanel" ref={box}><Answer key={at} x={REAL[at]} on={seen} /></div>
    </div>
  )
}

const AFTER: Record<string, string> = {
  citeright: 'Three real answers', matching: 'Run it yourself', voice: 'Your turn',
  tariff: 'Now plan the day', load: 'How is your day?', yoga: 'All five poses',
}

export default function Story({ id }: { id: string }) {
  const film = useRef<HTMLDivElement>(null)
  const [after, setAfter] = useState(false)
  const i = PROJECTS.findIndex((p) => p.id === id), p = PROJECTS[i], next = PROJECTS[i + 1], s = SCENES[id]
  const n = Math.max(...s.flap.map((f) => f.length)) + (s.unit ? 1.3 : 0)
  useEffect(() => {
    const calm = matchMedia('(prefers-reduced-motion: reduce)').matches
    document.documentElement.classList.toggle('still', calm)
    return startFilm(film.current!, s.frame, s.caps, setAfter, calm ? s.still : undefined)
  }, [s])
  return (
    <>
      <main>
        <div id="film" ref={film}><div className={`view o-${id}`}>
          <a className="back" href="/">Sai Sharan</a>
          <h1><span style={{ viewTransitionName: id }}>{s.title}</span></h1>
          {s.obj}
          {id === 'tariff' && <div className="o-dim" />}
          {s.caps.map(([t]) => <p key={t} className="o-cap">{t}</p>)}
          <div className="o-flood" style={{ background: s.color }} />
          <div className={`o-end ${s.dark ? 'dark' : ''}`} style={{ '--n': n, '--on': s.color } as CSSProperties}><strong><SplitFlapText text={s.flap[+after]} length={Math.max(...s.flap.map((f) => f.length))} />{s.unit && <span>{s.unit}</span>}</strong><p>{s.says}</p><small>{s.small}</small></div>
          <p className="o-hint">Scroll slowly</p>
        </div></div>
        <section className={`project p-${id}`} aria-labelledby="after">
          <div className="ptext">
            <h2 id="after">{AFTER[id]}</h2>
            <div className="pbody">
              <p>{id === 'citeright' ? 'A small AI model wrote these while answering questions about research papers. The scores are the checker’s own, and a sentence needs at least 0.675 to stay. We picked three clear cases, and the person who checked them agreed each time.' : p.body}</p>
              <p className="made">{p.made} {p.demoNote}</p>
              <p className="links">{p.links.map(([t, h]) => <a key={h} href={h} target="_blank" rel="noreferrer">{t}<span className="sr"> for {p.name}, opens in a new tab</span></a>)}</p>
            </div>
          </div>
          {id === 'citeright' ? <RealAnswers /> : p.demo}
        </section>
      </main>
      <nav className="next" aria-label="More projects">
        {next ? <>
          <p>Next project</p>
          <a className="big" href={`/${next.id}/`}><span style={{ viewTransitionName: next.id }}>{next.name}</span></a>
          <p><a href="/">All projects</a></p>
        </> : <>
          <p>That was the last one.</p>
          <a className="big" href="/">Back to home</a>
        </>}
      </nav>
    </>
  )
}
