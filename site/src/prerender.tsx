import { renderToString } from 'react-dom/server'
import App from './App'
import Story from './story/Story'
import { PROJECTS } from './projects'
import { LINE } from './components/Short'
export const html = () => renderToString(<App />)
export const stories = () => PROJECTS.map((p) => ({ id: p.id, name: p.name, line: LINE[p.id], body: renderToString(<Story id={p.id} />) }))
export { cost, PLAN, HOME } from './components/Tariff'
export { guess } from './components/Guess'
export { REAL } from './story/Story'
export { RUN } from './story/scenes'
export { BEST } from './components/Demos'
