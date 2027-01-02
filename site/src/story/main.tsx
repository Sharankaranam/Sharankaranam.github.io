import { hydrateRoot } from 'react-dom/client'
import '@fontsource-variable/bricolage-grotesque/standard.css'
import '@fontsource-variable/hanken-grotesk'
import '../index.css'
import './story.css'
import Story from './Story'
// One script for all six stories: the address says which one.
hydrateRoot(document.getElementById('root')!, <Story id={location.pathname.split('/')[1]} />)
