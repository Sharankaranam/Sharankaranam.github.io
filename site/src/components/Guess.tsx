import { useEffect, useRef, useState } from 'react'
import { GMAIL } from './Mail'

/** Fixed counter: how far down the page you are, in the site's own terms. */
export function Sure() {
  const [n, setN] = useState(0)
  useEffect(() => {
    let q = 0
    const f = () => { cancelAnimationFrame(q); q = requestAnimationFrame(() => setN(Math.round(Math.min(1, scrollY / Math.max(1, document.documentElement.scrollHeight - innerHeight)) * 100))) }
    f(); addEventListener('scroll', f, { passive: true })
    return () => { removeEventListener('scroll', f); cancelAnimationFrame(q) }
  }, [])
  const end = n >= 99, cls = `sure ${n > 2 ? 'in' : ''} ${end ? 'end' : ''}`
  const body = <><i style={{ scale: `${n / 100} 1` }} /><span>{end ? 'Sure? Write to me.' : `${n}% sure about me`}</span></>
  return end ? <a className={cls} href={GMAIL} target="_blank" rel="noreferrer">{body}</a> : <div className={cls} aria-hidden="true">{body}</div>
}

type Seen = { work: number; about: number; tries: number }
const secs = (n: number) => (Math.round(n) === 1 ? '1 second' : `${Math.round(n)} seconds`)

/** A guess as a range. Little evidence gives a wide range, more evidence narrows it. */
export function guess({ work, about, tries }: Seen) {
  const all = [
    { who: 'You might be hiring.', w: about * 1.6, why: `you spent ${secs(about)} reading where I’ve worked` },
    { who: 'You probably build things too.', w: work * 0.45 + tries * 4, why: tries ? `you spent ${secs(work)} on the projects and tried the demos ${tries === 1 ? 'once' : `${tries} times`}` : `you spent ${secs(work)} on the projects` },
    { who: 'You might be passing by.', w: 7, why: 'you came down here quickly' },
  ].sort((a, b) => b.w - a.w)
  const share = all[0].w / all.reduce((s, x) => s + x.w, 0)
  const doubt = 1 / (1 + (work + about + tries * 3) / 22)
  return { ...all[0], lo: Math.round(100 * share * (1 - doubt * 0.75)), hi: Math.min(97, Math.round(100 * (share + (1 - share) * (0.25 + doubt * 0.5)))) }
}

export default function Guess() {
  const seen = useRef<Seen>({ work: 0, about: 0, tries: 0 })
  const box = useRef<HTMLElement>(null)
  const [g, setG] = useState<ReturnType<typeof guess> | null>(null)
  const [said, setSaid] = useState<'yes' | 'no' | null>(null)
  useEffect(() => {
    const id = setInterval(() => {
      if (document.hidden) return
      const at = document.elementFromPoint(innerWidth / 2, innerHeight / 2)
      if (at?.closest('#work')) seen.current.work += 0.5
      else if (at?.closest('#about')) seen.current.about += 0.5
    }, 500)
    const t = (e: Event) => { if ((e.target as Element).closest('.demo button, .piece')) seen.current.tries++ }
    document.addEventListener('click', t)
    const c = (e: Event) => { if ((e.target as Element).closest('.demo select, .demo input')) seen.current.tries++ }
    document.addEventListener('change', c)
    const io = new IntersectionObserver(([e]) => { if (e.isIntersecting) { setG(guess(seen.current)); io.disconnect() } }, { threshold: 0.5 })
    io.observe(box.current!)
    return () => { clearInterval(id); document.removeEventListener('click', t); document.removeEventListener('change', c); io.disconnect() }
  }, [])
  return (
    <section className={`guess ${g ? 'in' : ''}`} ref={box} aria-labelledby="guess">
      <p className="g-top">Now let me guess who you are.</p>
      <h2 id="guess">{g ? g.who : 'Thinking.'}</h2>
      <div className="g-bar" aria-hidden="true"><i style={g ? { left: `${g.lo}%`, right: `${100 - g.hi}%` } : undefined} /></div>
      <p className="g-why">{g ? <><b>{g.lo} to {g.hi}% sure</b>, because {g.why}.</> : 'One moment.'}</p>
      <div className="row g-ans" aria-live="polite">
        {said ? <p>{said === 'yes' ? (g?.who === 'You might be hiring.' ? 'Good, because I’m looking for an internship or a full-time role. Write to me, just below.' : 'Good. Now you know how I like my programs: with a reason.') : 'Fair enough. I did say I wasn’t sure.'}</p>
          : <><button className="btn" onClick={() => setSaid('yes')}>You got me</button><button className="btn quiet" onClick={() => setSaid('no')}>Not even close</button></>}
      </div>
      <p className="g-small">It only used the time you spent on this page. Nothing was saved or sent.</p>
    </section>
  )
}
