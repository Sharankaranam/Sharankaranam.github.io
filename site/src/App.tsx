import { Fragment, useEffect, useState } from 'react'
import FuzzyHero from './components/FuzzyHero'
import Guess, { Sure } from './components/Guess'
import Short from './components/Short'
import Mail from './components/Mail'
import { MORE, PROJECTS } from './projects'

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

const FULL = ['full', 'work', 'about', 'contact', ...PROJECTS.map((p) => p.id)]

export default function App() {
  // The short version is the main page. Only links into the full page open the full page.
  const [full, setFull] = useState(false)
  useEffect(() => {
    const f = () => setFull(FULL.includes(location.hash.slice(1)))
    f(); addEventListener('hashchange', f); return () => removeEventListener('hashchange', f)
  }, [])
  // After a switch the browser can't scroll by itself: the target has only just been drawn.
  useEffect(() => {
    if (full) document.getElementById(location.hash.slice(1))?.scrollIntoView({ behavior: 'instant' })
    else if (location.hash) scrollTo({ top: 0, behavior: 'instant' })
  }, [full])
  if (!full) return <Short projects={PROJECTS} />
  return (
    <>
      <Sure />
      <span id="full" />
      <a className="skip" href="#work">Skip to projects</a>
      <header className="top"><a href="#full">Sai Sharan</a><nav aria-label="Main"><a href="#work">Projects</a><a href="#about">About</a><a href="#contact">Contact</a></nav></header>
      <main>
        <section className="hero">
          <h1>Sai Sharan Karanam</h1>
          <div className="hello">
            <div><p className="lede">I like programs that admit when they’re not sure.</p>
            <p className="seek">I’m looking for an internship or a full-time role in AI and machine learning. <a href="#contact">Write to me</a></p>
            <p className="hurry">In a hurry? <a href="#short">Read the one-minute version</a></p></div>
            <p>I’m doing my master’s in computer science at the University of Neuchâtel. Most of what I build ends up circling the same question: can the program tell you <em>why</em> it said that?</p>
          </div>
        </section>
        <div id="work">
          {PROJECTS.map((p) => (<Fragment key={p.id}>
            {p.id === 'load' && <div className="fuzzy"><p className="aside">This is how the next one thinks. The pale edges are where it isn’t sure.</p><FuzzyHero /></div>}
            <section className={`project ${p.tone} p-${p.id}`} aria-labelledby={p.id}>
              <div className="ptext">
                <h2 id={p.id}><a className="opens" href={`/${p.id}/`} style={{ viewTransitionName: p.id }}>{p.name}</a></h2>
                <div className="pbody"><p>{p.body}</p>
                <p className="made">{p.made} {p.demoNote}</p>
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
            <div><h3>More projects</h3>
              <ul className="pubs">{MORE.map((p) => <li key={p.href}><a href={p.live} target="_blank" rel="noreferrer">{p.name}<span className="sr">, demo, opens in a new tab</span></a> {p.line} <a className="code" href={p.href} target="_blank" rel="noreferrer">Code<span className="sr"> for {p.name}, opens in a new tab</span></a></li>)}</ul></div>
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
    </>
  )
}
