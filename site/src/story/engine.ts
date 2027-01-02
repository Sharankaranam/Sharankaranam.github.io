/** Scrolling is the camera. Every picture is a function of one number, p, from 0 to 1. */
export const part = (p: number, a: number, b: number) => { const t = Math.min(1, Math.max(0, (p - a) / (b - a))); return t * t * (3 - 2 * t) }
export const mix = (a: number, b: number, t: number) => a + (b - a) * t
export const show = (p: number, a: number, b: number, f = 0.022) => part(p, a, a + f) * (1 - part(p, b - f, b))
export const fade = (e: HTMLElement, v: number) => { e.style.opacity = v.toFixed(3); e.style.visibility = v > 0.003 ? 'visible' : 'hidden' }

export type Cam = { x?: number; y?: number; z?: number; rx?: number; ry?: number; rz?: number }
/** Moves the whole object: shifts are in parts of its own width, turns in degrees. */
export type Kit = { W: number; phone: boolean; q: (s: string) => HTMLElement[]; cam: (c: Cam) => void }
export type Frame = (p: number, k: Kit) => void

export function startFilm(film: HTMLElement, frame: Frame, caps: [string, number, number][], after: (on: boolean) => void, still?: number) {
  const seen = new Map<string, HTMLElement[]>()
  const q = (s: string) => { let e = seen.get(s); if (!e) seen.set(s, (e = [...film.querySelectorAll<HTMLElement>(s)])); return e }
  const [obj] = q('.o-obj'), [h1] = q('h1'), [hint] = q('.o-hint'), [flood] = q('.o-flood'), [end] = q('.o-end'), [small] = q('.o-end small'), [from] = q('[data-flood]'), C = q('.o-cap')
  // how far the object still waits below the screen, in pixels: the title has the screen to itself first
  let below = 0
  const k: Kit = { W: 0, phone: false, q, cam: ({ x = 0, y = 0, z = 0, rx = 0, ry = 0, rz = 0 }) => { obj.style.transform = `translate3d(${x * k.W}px,${y * k.W + below}px,${z * k.W}px) rotateX(${rx}deg) rotateY(${ry}deg) rotateZ(${rz}deg)` } }
  const size = () => { k.W = obj.offsetWidth; k.phone = innerWidth <= 820 }
  if (still !== undefined) { size(); frame(still, k); after(true); return () => {} }
  const draw = (p: number) => {
    fade(h1, 1 - part(p, 0.025, 0.065)); h1.style.transform = `translateZ(${mix(0, 420, part(p, 0, 0.07))}px)`
    below = (1 - part(p, 0.018, 0.112)) * (innerHeight * 1.5 + k.W)
    fade(hint, 1 - part(p, 0, 0.03))
    frame(p, k)
    caps.forEach(([, a, b], i) => { const o = show(p, Math.max(a, 0.11), b); fade(C[i], o); C[i].style.transform = `translate3d(0,${(1 - o) * (p < (a + b) / 2 ? 46 : -46)}px,0)` })
    // the colour grows out of one part of the object until it fills the screen
    const f = part(p, 0.78, 0.86); flood.style.visibility = f > 0 ? 'visible' : 'hidden'
    if (f > 0) { const b = from.getBoundingClientRect(); flood.style.transform = `translate3d(${mix(b.left, 0, f)}px,${mix(b.top, 0, f)}px,0) scale(${mix(b.width / innerWidth, 1, f)},${mix(b.height / innerHeight, 1, f)})` }
    const n = part(p, 0.845, 0.89); fade(end, n); end.style.transform = `scale(${mix(0.88, 1, n)})`; after(p > 0.9); fade(small, part(p, 0.95, 0.985))
  }
  const goal = () => Math.min(1, Math.max(0, scrollY / (film.offsetHeight - innerHeight)))
  let p = goal(), id = 0
  // The picture follows the scroll with a little weight, and rests when nothing moves.
  const tick = () => { const g = goal(); p += (g - p) * 0.14; if (Math.abs(g - p) < 0.00004) { p = g; id = 0 } draw(p); if (id) id = requestAnimationFrame(tick) }
  const wake = () => { if (!id) id = requestAnimationFrame(tick) }
  const fit = () => { size(); draw(p); wake() }
  fit(); document.fonts.ready.then(fit)
  addEventListener('scroll', wake, { passive: true }); addEventListener('resize', fit)
  return () => { cancelAnimationFrame(id); removeEventListener('scroll', wake); removeEventListener('resize', fit) }
}
