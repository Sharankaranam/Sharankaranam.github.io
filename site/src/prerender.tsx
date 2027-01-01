import { renderToString } from 'react-dom/server'
import App from './App'
export const html = () => renderToString(<App />)
export { cost, PLAN } from './components/Tariff'
export { guess } from './components/Guess'
