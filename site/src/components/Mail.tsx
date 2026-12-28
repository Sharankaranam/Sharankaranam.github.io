import { useState } from 'react'
import Magnet from './Magnet'

const TO = 'karanamsaisharan@gmail.com'
const GMAIL = `https://mail.google.com/mail/?view=cm&fs=1&to=${TO}`

/** Mail links do nothing on computers without a mail app, so every click also copies the address and offers Gmail. */
export default function Mail() {
  const [note, setNote] = useState('')
  const copy = async (opened: boolean) => {
    try {
      await navigator.clipboard.writeText(TO)
      setNote(opened ? 'Address copied. If no mail app opened, paste it anywhere or use Gmail.' : 'Address copied.')
    } catch { setNote(`Copying didn’t work here. The address is ${TO}.`) }
  }
  return (
    <>
      <h2><a className="plain" href={GMAIL} target="_blank" rel="noreferrer">Write to me<span className="sr"> in Gmail, opens in a new tab</span></a></h2>
      <Magnet padding={60} magnetStrength={5}><a className="mail" href={`mailto:${TO}`} onClick={() => copy(true)}>{TO}</a></Magnet>
      <div className="row mail-row">
        <a className="btn" href={GMAIL} target="_blank" rel="noreferrer">Write in Gmail</a>
        <button className="btn" onClick={() => copy(false)}>Copy address</button>
      </div>
      <p className="mail-note" role="status">{note}</p>
    </>
  )
}
export { GMAIL }
