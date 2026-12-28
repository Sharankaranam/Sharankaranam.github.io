import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque/standard.css'
import '@fontsource-variable/hanken-grotesk'
import './index.css'
import App from './App'
import { Globals } from '@react-spring/web'

if (matchMedia('(prefers-reduced-motion: reduce)').matches) Globals.assign({ skipAnimation: true })
const el = document.getElementById('root')!
if (el.firstElementChild) hydrateRoot(el, <App />)
else createRoot(el).render(<App />)
