import { Fragment, useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import FuzzyHero from './components/FuzzyHero'
import Guess, { Sure } from './components/Guess'
import Tariff from './components/Tariff'
import Mail from './components/Mail'
import { BanditDemo, CiteDemo, CiteResults, GestureStage, LoadDemo, YogaDemo } from './components/Demos'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

const GH = 'https://github.com/'
type P = { id: string; name: string; tone: string; body: ReactNode; made: string; links: [string, string][]; demo: ReactNode }
const PROJECTS: P[] = [
  {
    id: 'citeright', name: 'CiteRight', tone: 'ink', demo: <><CiteDemo /><CiteResults /></>,
    body: 'Small language models are very good at citing papers that don’t say what they claim. CiteRight checks each cited sentence against its source and throws out the ones that don’t hold up. Sometimes nothing survives, and then it just says “Not enough evidence.”',
    made: 'Generative AI, 2026. Qwen2.5-3B, LoRA, retrieval.',
    links: [['Code', GH + 'Sharankaranam/CiteRight-MSGAI-HS2026']],
  },
  {
    id: 'matching', name: 'Matching bandits', tone: 'paper', demo: <BanditDemo />,
    body: 'Who should go to which college, if you only find out how good a match is by trying it? This reproduces CombUCB1, then pushes it further: colleges with more than one seat, and rewards that depend on the whole group.',
    made: 'Online learning, 2026. Python notebooks. This small version runs in your browser.',
    links: [['Code and report', GH + 'sssstong55t-sudo/CombUCB1-for-Matching-Bandits']],
  },
  {
    id: 'voice', name: 'Voice and hands', tone: 'violet', demo: <GestureStage />,
    body: 'A toolkit for moving digital objects without a mouse. You point at something, say “move this there”, and it has to work out what “this” and “there” were.',
    made: 'Multimodal interaction, 2026. Python, computer vision, speech.',
    links: [['Code', GH + 'bohdanpotuzhnyi/JMCS_MMI_course_project']],
  },
  {
    id: 'tariff', name: 'Tariff scheduler', tone: 'amber', demo: <Tariff />,
    body: 'If electricity costs something different every 15 minutes, when do you charge the car? This works it out for the car, the heat pump and the laundry, without tripping the breaker.',
    made: 'Energy, 2026. Python, FastAPI, React. The prices are a simulated winter day, and the plan comes from its real scheduler.',
    links: [['Code', GH + 'Sharankaranam/Urban_Computing-2026']],
  },
  {
    id: 'load', name: 'Load manager', tone: 'tomato', demo: <LoadDemo />,
    body: '“Rate your stress from 1 to 10” is a strange thing to ask a person. Here you use words like drained or pressured, and it does the maths on what those words might mean before telling you to take something off your plate.',
    made: 'Fuzzy logic, 2026. Python, FastAPI, Next.js. The numbers here come from its real engine.',
    links: [['Code', GH + 'Sharankaranam/Computing-with-Words-CWW-Behavioral-Load-Manager']],
  },
  {
    id: 'yoga', name: 'Yoga trainer', tone: 'paper', demo: <YogaDemo />,
    body: 'A website that teaches five basic yoga poses, one step at a time, with a practice mode to follow along.',
    made: 'Web app, 2025. JavaScript.',
    links: [['Open the site', 'https://trailblazers-kare.github.io/'], ['Code', GH + 'Trailblazers-KARE/Trailblazers-KARE.github.io']],
  },
]
// Bars run from 2021 to early 2028: start and end in years, for the drawing only.
const LOG: [string, string, string, number, number][] = [
  ['Feb 2026 to Feb 2028', 'MSc Computer Science, Data Science', 'University of Neuchâtel, Switzerland.', 2026.1, 2028.1],
  ['May to Dec 2025', 'AI app developer intern', 'Concierge Connected Care, Switzerland. Wellness tracking in Flutter and Firebase, and a retrieval pipeline behind it.', 2025.35, 2026],
  ['Apr 2024 to Apr 2025', 'Head of Robotics', 'IEEE Robotics and Automation Society, student branch. Workshops, events, and a glove that reads hand gestures.', 2024.27, 2025.3],
  ['May to Jul 2024', 'Machine learning intern', 'Phemesoftware, India. Spotting vehicles and traffic jams in live video with YOLOv8.', 2024.35, 2024.58],
  ['2021 to 2025', 'BTech Computer Science, AI and ML', 'Kalasalingam Academy of Research and Education, India.', 2021.5, 2025.4],
]
const T0 = 2021, T1 = 2028.25, NOW = 2027
const pos = (y: number) => `${((y - T0) / (T1 - T0)) * 100}%`

export default function App() {
  const root = useRef<HTMLDivElement>(null)
  const lenis = useRef<Lenis | null>(null)
  useGSAP((_, safe) => {
    const mm = gsap.matchMedia()
    mm.add('(prefers-reduced-motion: no-preference)', () => {
      const l = (lenis.current = new Lenis({ anchors: true }))
      l.on('scroll', ScrollTrigger.update)
      const tick = (t: number) => l.raf(t * 1000)
      gsap.ticker.add(tick); gsap.ticker.lagSmoothing(0)
      let alive = true
      document.fonts.ready.then(safe!(() => {
        if (!alive) return
        document.documentElement.classList.remove('js')
        gsap.from('.set .loose, .set .strict', { scaleY: 0, transformOrigin: '50% 100%', duration: 1.1, ease: 'expo.out', stagger: 0.08, scrollTrigger: { trigger: '.fz-plot', start: 'top 82%' } })
        SplitText.create('.hero h1', { type: 'words,chars', mask: 'words', autoSplit: true, onSplit: (s) => gsap.from(s.chars, { yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: 0.022 }) })
        ScrollTrigger.refresh()
      }))
      return () => { alive = false; gsap.ticker.remove(tick); l.destroy() }
    })
  }, { scope: root })
  return (
    <div ref={root}>
      <Sure />
      <a className="skip" href="#work">Skip to projects</a>
      <header className="top"><a href="#top">Sai Sharan</a><nav aria-label="Main"><a href="#work">Projects</a><a href="#about">About</a><a href="#contact">Contact</a></nav></header>
      <main id="top">
        <section className="hero">
          <h1>Sai Sharan Karanam</h1>
          <div className="hello">
            <div><p className="lede">I like programs that admit when they’re not sure.</p>
            <p className="seek">I’m looking for an internship or a full-time role in AI and machine learning. <a href="#contact">Write to me</a></p></div>
            <p>I’m doing my master’s in computer science at the University of Neuchâtel. Most of what I build ends up circling the same question: can the program tell you <em>why</em> it said that?</p>
          </div>
        </section>
        <div id="work">
          {PROJECTS.map((p) => (<Fragment key={p.id}>
            {p.id === 'load' && <div className="fuzzy"><p className="aside">This is how the next one thinks. The pale edges are where it isn’t sure.</p><FuzzyHero /></div>}
            <section className={`project ${p.tone} p-${p.id}`} aria-labelledby={p.id}>
              <div className="ptext">
                <h2 id={p.id}>{p.name}</h2>
                <div className="pbody"><p>{p.body}</p>
                <p className="made">{p.made}</p>
                <p className="links">{p.links.map(([t, h]) => <a key={h} href={h} target="_blank" rel="noreferrer">{t}<span className="sr"> for {p.name}, opens in a new tab</span></a>)}</p></div>
              </div>
              {p.demo}
            </section>
          </Fragment>))}
        </div>
        <section className="about" id="about">
          <h2>So far</h2>
          <div className="time">
            <p className="years" aria-hidden="true">{[2021, 2022, 2023, 2024, 2025, 2026, 2027, 2028].map((y) => <span key={y} style={{ left: pos(y) }}>{y}</span>)}</p>
            <ul>{LOG.map(([d, n, b, from, to]) => (
              <li key={n}>
                <div className="track" aria-hidden="true">
                  <i style={{ left: pos(from), width: `calc(${pos(Math.min(to, NOW))} - ${pos(from)})` }} className={to > NOW ? 'open' : ''} />
                  {to > NOW && <i className="later" style={{ left: pos(NOW), width: `calc(${pos(to)} - ${pos(NOW)})` }} />}
                </div>
                <h3>{n}</h3><p className="when">{d}</p><p className="what">{b}</p>
              </li>))}</ul>
            <p className="small">The dotted part hasn’t happened yet, so I’m not sure about it.</p>
          </div>
          <div className="more">
            <div><h3>Published</h3>
              <ul className="pubs">
                <li><a href="https://doi.org/10.1109/iceti63946.2024.10777159" target="_blank" rel="noreferrer">Yoga Pose Estimation using PoseNet Model</a> IEEE, 2024. First author.</li>
                <li><a href="https://doi.org/10.1109/icacrs58579.2023.10405118" target="_blank" rel="noreferrer">Analysis of Traffic Management System using YOLOv8</a> IEEE, 2023. Co-author.</li>
              </ul></div>
            <div><h3>Also</h3><p>Top 5 in CODE-RUSH 2024, a national contest by IBM.</p>
            <p>I mostly work in Python, with PyTorch and TensorFlow. I speak English, Hindi and Telugu.</p></div>
          </div>
        </section>
        <Guess />
      </main>
      <footer id="contact">
        <Mail />
        <p>If I’m slow to reply I’m probably in a ranked match.</p>
        <p className="links"><a href="https://github.com/Sharankaranam">GitHub</a><a href="https://www.linkedin.com/in/sharankaranam">LinkedIn</a><a href="https://orcid.org/0009-0007-2073-9768">ORCID</a><a href="https://x.com/Sharan_karanam">X</a></p>
      </footer>
    </div>
  )
}
