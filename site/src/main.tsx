import { createRoot, hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque/standard.css'
import '@fontsource-variable/hanken-grotesk'
import './index.css'
import App from './App'
const el = document.getElementById('root')!
if (el.firstElementChild) hydrateRoot(el, <App />)
else createRoot(el).render(<App />)
