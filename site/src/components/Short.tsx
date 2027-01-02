import { GMAIL } from './Mail'
import { MORE, type P } from '../projects'

const GH = 'https://github.com/'
export const LINE: Record<string, string> = {
  citeright: 'Checks if a cited paper really says it. Now admits “I don’t know” to 83% of questions with no answer, up from 63%.',
  matching: 'Learns who fits where by trying, even when a college has several seats.',
  voice: 'Moves objects when you point and talk.',
  tariff: 'Runs your appliances at the right hours: CHF 5.75, not 11.13 when it all starts in the evening, on a simulated day.',
  load: 'Plans your day from words like “drained”, not numbers.',
  yoga: 'Teaches five poses, one step at a time.',
}

/** Everything a recruiter needs, on one screen. Each project opens for more. It prints to one page. */
export default function Short({ projects }: { projects: P[] }) {
  return (
    <main className="short" id="short">
      <div className="s-top">
        <h1>Sai Sharan Karanam</h1>
        <p>Master’s student in computer science at the University of Neuchâtel. <b>Looking for an internship or a full-time role in AI and machine learning.</b> Have five minutes? <a href="#full">See the full version, with demos</a></p>
      </div>
      <ul className="s-rows">{projects.map((p) => (
        <li key={p.id} className={p.tone}>
          <details name="project">
            <summary><h2><a className="opens" href={`/${p.id}/`} style={{ viewTransitionName: p.id }}>{p.name}</a></h2><span>{LINE[p.id]}</span><i aria-hidden="true" /></summary>
            <div className="s-open">
              <p>{p.body}</p>
              <div><p>{p.made}</p>
                <p className="links"><a href={`/${p.id}/`}>Watch how it works<span className="sr">: {p.name}</span></a>{p.links.map(([t, h]) => <a key={h} href={h} target="_blank" rel="noreferrer">{t}<span className="sr"> for {p.name}, opens in a new tab</span></a>)}{!p.links.some(([t]) => t === 'Try the demo') && <a href={`#${p.id}`}>Try the demo<span className="sr"> of {p.name}</span></a>}</p></div>
            </div>
          </details>
          <a className="s-print" href={p.links.at(-1)![1]}>Code</a>
        </li>))}</ul>
      <dl className="s-facts">
        <div><dt>Published</dt><dd><a href="https://doi.org/10.1109/iceti63946.2024.10777159" target="_blank" rel="noreferrer">Yoga poses with PoseNet</a>, IEEE 2024, first author<br /><a href="https://doi.org/10.1109/icacrs58579.2023.10405118" target="_blank" rel="noreferrer">Traffic with YOLOv8</a>, IEEE 2023</dd></div>
        <div><dt>More projects</dt><dd>{MORE.map((p, i) => <span key={p.href}>{i > 0 && ', '}<a href={p.live} target="_blank" rel="noreferrer">{p.name}</a></span>)}</dd></div>
        <div><dt>Write to me</dt><dd><a href={GMAIL} target="_blank" rel="noreferrer">karanamsaisharan@gmail.com</a><br /><a href={GH + 'Sharankaranam'}>GitHub</a>, <a href="https://www.linkedin.com/in/sharankaranam">LinkedIn</a></dd></div>
      </dl>
      <p className="s-more"><a className="btn" href="#full">See the full version</a><button className="btn" onClick={() => print()}>Save as PDF</button></p>
    </main>
  )
}
