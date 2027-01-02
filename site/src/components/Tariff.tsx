import { useState, type CSSProperties } from 'react'
import day from '@/data/day.json'

// Prices of one simulated winter day in Rp./kWh, 96 quarter hours, from the project's own data.
// PLAN is what its real scheduler returned for these three devices, one at a time.
export const DEV = [
  { name: 'Car', kw: 7.4, len: 12 },
  { name: 'Heat pump', kw: 2.5, len: 16 },
  { name: 'Laundry', kw: 2.5, len: 8 },
]
export const HOME = [72, 68, 76]
export const PLAN = [0, 12, 88]
const MAX = Math.max(...day)
export const cost = (at: number[]) => at.reduce((s, a, i) => { for (let k = a; k < a + DEV[i].len; k++) s += (day[k] * DEV[i].kw * 0.25) / 100; return s }, 0)
const clock = (s: number) => `${String(Math.floor(s / 4)).padStart(2, '0')}:${String((s % 4) * 15).padStart(2, '0')}`
const BEST = cost(PLAN)

export default function Tariff() {
  const [at, setAt] = useState(HOME)
  const on = day.map((_, s) => DEV.reduce((n, d, i) => n + (s >= at[i] && s < at[i] + d.len ? 1 : 0), 0))
  const kw = Math.max(...day.map((_, s) => (on[s] > 1 ? DEV.reduce((n, d, i) => n + (s >= at[i] && s < at[i] + d.len ? d.kw : 0), 0) : 0)))
  const blown = on.some((n) => n > 1)
  const c = cost(at), diff = Math.round((c - BEST) * 100)
  return (
    <div className="demo tar">
      <div className="tar-top" aria-live="polite">
        <strong>{blown ? 'Lights out' : `CHF ${c.toFixed(2)}`}</strong>
        <p>{blown ? <><b>The breaker trips.</b> That’s {kw.toFixed(1)} kW at the same time. It allows one of these at a time, so move them apart.</>
          : diff <= 0 ? <><b>That’s the best plan.</b> The program charges the car while you sleep, for the same price.</>
          : <><b>{diff} Rappen more than the program.</b> The tall bars are the expensive hours.</>}</p>
      </div>
      <svg className="tar-day" viewBox="0 0 960 200" preserveAspectRatio="none" role="img" aria-label="Electricity price through the day. It is cheapest at night and most expensive around 18:00.">
        {day.map((p, s) => <rect key={s} x={s * 10} width={on[s] ? 10 : 8.4} y={200 - (p / MAX) * 196} height={(p / MAX) * 196} className={on[s] > 1 ? 'bad' : on[s] ? 'on' : ''} />)}
      </svg>
      <div className={`tar-rows ${blown ? 'blown' : ''}`}>
        {DEV.map((d, i) => (
          <div key={d.name} className="tar-row" style={{ '--len': d.len, '--at': at[i] } as CSSProperties}>
            <input type="range" min={0} max={96 - d.len} step={2} value={at[i]} aria-label={d.name} aria-valuetext={`${clock(at[i])} to ${clock(at[i] + d.len)}`} onChange={(e) => setAt(at.map((x, k) => (k === i ? +e.target.value : x)))} />
            <p aria-hidden="true"><b>{d.name}</b> {clock(at[i])} to {clock(at[i] + d.len)}</p>
            <span aria-hidden="true" />
          </div>))}
      </div>
      <p className="tar-hours" aria-hidden="true">{[0, 6, 12, 18, 24].map((h) => <span key={h} style={{ left: `${(h / 24) * 100}%` }}>{h}:00</span>)}</p>
      <div className="row"><button className="btn" onClick={() => setAt(PLAN)}>Show its plan</button><button className="btn quiet" onClick={() => setAt(HOME)}>Everyone gets home</button><small>Drag the three blocks.</small></div>
    </div>
  )
}
