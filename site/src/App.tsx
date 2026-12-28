import { useRef, type ReactNode } from 'react'
import gsap from 'gsap'
import { ScrollTrigger } from 'gsap/ScrollTrigger'
import { SplitText } from 'gsap/SplitText'
import { useGSAP } from '@gsap/react'
import Lenis from 'lenis'
import FuzzyHero from './components/FuzzyHero'
import Guess, { Sure } from './components/Guess'
import Magnet from './components/Magnet'
import { BanditDemo, CiteDemo, GestureDemo, LoadDemo, YogaDemo } from './components/Demos'

gsap.registerPlugin(useGSAP, ScrollTrigger, SplitText)

const GH = 'https://github.com/'
type P = { id: string; name: string; tone: string; body: ReactNode; made: string; links: [string, string][]; demo: ReactNode }
const PROJECTS: P[] = [
  {
    id: 'citeright', name: 'CiteRight', tone: 'ink', demo: <CiteDemo />,
    body: 'Small language models are very good at citing papers that don’t say what they claim. CiteRight checks each cited sentence against its source and throws out the ones that don’t hold up. Sometimes nothing survives, and then it just says “Not enough evidence.”',
    made: 'Team project for a generative AI course, 2026. Qwen2.5-3B, LoRA, retrieval.',
    links: [['Code', GH + 'Sharankaranam/CiteRight-MSGAI-HS2026']],
  },
  {
    id: 'load', name: 'Load manager', tone: 'tomato', demo: <LoadDemo />,
    body: '“Rate your stress from 1 to 10” is a strange thing to ask a person. Here you use words like drained or pressured, and it does the maths on what those words might mean before telling you to take something off your plate.',
    made: 'Team project for Fuzzy Sets and Systems, 2026. Python, FastAPI, Next.js. The numbers here come from its real engine.',
    links: [['Code', GH + 'Sharankaranam/Computing-with-Words-CWW-Behavioral-Load-Manager']],
  },
  {
    id: 'matching', name: 'Matching bandits', tone: 'paper', demo: <BanditDemo />,
    body: 'Who should go to which college, if you only find out how good a match is by trying it? We reproduced CombUCB1, then pushed it further: colleges with more than one seat, and rewards that depend on the whole group.',
    made: 'Group project, 2026. Python notebooks. This small version runs in your browser.',
    links: [['Code and report', GH + 'sssstong55t-sudo/CombUCB1-for-Matching-Bandits']],
  },
  {
    id: 'voice', name: 'Voice and hands', tone: 'violet', demo: <GestureDemo />,
    body: 'A toolkit for moving digital objects without a mouse. You point at something, say “move this there”, and it has to work out what “this” and “there” were.',
    made: 'Team project for a multimodal interaction course, 2026. Python, computer vision, speech.',
    links: [['Code', GH + 'bohdanpotuzhnyi/JMCS_MMI_course_project']],
  },
  {
    id: 'yoga', name: 'Yoga trainer', tone: 'amber', demo: <YogaDemo />,
    body: 'A website that teaches five basic yoga poses, one step at a time, with a practice mode to follow along.',
    made: 'Made with three others at Kalasalingam, 2025. JavaScript.',
    links: [['Open the site', 'https://trailblazers-kare.github.io/'], ['Code', GH + 'Trailblazers-KARE/Trailblazers-KARE.github.io']],
  },
]
const LOG: [string, string, string][] = [
  ['Until Feb 2028', 'MSc Computer Science, Data Science', 'University of Neuchâtel, Switzerland.'],
  ['May to Dec 2025', 'AI app developer intern', 'Concierge Connected Care, Switzerland. Wellness tracking in Flutter and Firebase, and a retrieval pipeline behind it.'],
  ['2021 to 2025', 'BTech Computer Science, AI and ML', 'Kalasalingam Academy of Research and Education, India.'],
  ['Apr 2024 to Apr 2025', 'Head of Robotics', 'IEEE Robotics and Automation Society, student branch. Workshops, events, and a glove that reads hand gestures.'],
  ['May to Jul 2024', 'Machine learning intern', 'Phemesoftware, India. Spotting vehicles and traffic jams in live video with YOLOv8.'],
]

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
        gsap.from('.set .loose, .set .strict', { scaleY: 0, transformOrigin: '50% 100%', duration: 1.1, ease: 'expo.out', stagger: 0.08 })
        SplitText.create('.hero h1', { type: 'words,chars', mask: 'words', autoSplit: true, onSplit: (s) => gsap.from(s.chars, { yPercent: 110, duration: 0.9, ease: 'power4.out', stagger: 0.022 }) })
        ScrollTrigger.refresh()
      }))
      gsap.utils.toArray<HTMLElement>('.project').forEach((el) =>
        gsap.from(el.querySelector('h2'), { x: 90, ease: 'none', scrollTrigger: { trigger: el, start: 'top bottom', end: 'top 20%', scrub: 0.6 } }))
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
          <p className="lede">I like programs that admit when they’re not sure.</p>
          <FuzzyHero />
        </section>
        <section className="intro">
          <p>I’m doing my master’s in computer science at the University of Neuchâtel. Most of what I build ends up circling the same question: can the program tell you <em>why</em> it said that?</p>
          <p className="aside">The chart is real, by the way. It’s how our load manager decides if you’re energized, drained or exhausted. The pale edges are where it isn’t sure.</p>
        </section>
        <div id="work">
          {PROJECTS.map((p) => (
            <section key={p.id} className={`project ${p.tone}`} aria-labelledby={p.id}>
              <div className="ptext">
                <h2 id={p.id}>{p.name}</h2>
                <p>{p.body}</p>
                <p className="made">{p.made}</p>
                <p className="links">{p.links.map(([t, h]) => <a key={h} href={h} target="_blank" rel="noreferrer">{t}<span className="sr"> for {p.name}, opens in a new tab</span></a>)}</p>
              </div>
              {p.demo}
            </section>
          ))}
        </div>
        <section className="about" id="about">
          <h2>So far</h2>
          <div>
            <dl>{LOG.map(([d, t, b]) => <div key={t}><dt><span>{d}</span>{t}</dt><dd>{b}</dd></div>)}</dl>
            <p>I also wrote a paper on managing traffic with YOLOv8, published by IEEE, and finished in the top 5 of CODE-RUSH 2024, a national contest by IBM.</p>
            <p>I mostly work in Python, with PyTorch and TensorFlow. I speak English, Hindi and Telugu.</p>
          </div>
        </section>
        <Guess />
      </main>
      <footer id="contact">
        <h2>Write to me</h2>
        <Magnet padding={60} magnetStrength={5}><a className="mail" href="mailto:karanamsaisharan@gmail.com">karanamsaisharan@gmail.com</a></Magnet>
        <p>If I’m slow to reply I’m probably in a ranked match.</p>
        <p className="links"><a href="https://github.com/Sharankaranam">GitHub</a><a href="https://www.linkedin.com/in/sharankaranam">LinkedIn</a><a href="https://orcid.org/0009-0007-2073-9768">ORCID</a><a href="https://x.com/Sharan_karanam">X</a></p>
      </footer>
    </div>
  )
}
