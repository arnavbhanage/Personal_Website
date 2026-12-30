import { lazy, Suspense, useState } from 'react'
import { ArrowLeft, Share2, ContactRound, RotateCw } from 'lucide-react'
import { contact } from './profile'
import { version, useIcon, useMagnets } from './interactions'

const params = new URLSearchParams(location.search)
const QRCode = lazy(() => import('qrcode.react').then(module => ({default: module.QRCodeSVG})))
export const view = !['/', '/index.html'].includes(location.pathname) ? '404'
  : params.has('card') ? 'card' : params.has('changelog') ? 'changelog' : null
const name = 'Arnav Bhanage'
const vcard = ['BEGIN:VCARD', 'VERSION:3.0', 'N:Bhanage;Arnav;;;', 'FN:' + name,
  'EMAIL;TYPE=INTERNET:' + contact.email, 'URL:' + contact.linkedin, 'URL:' + contact.github,
  'END:VCARD', ''].join('\r\n')

function BusinessCard() {
  const [message, setMessage] = useState('')
  const url = location.origin + '/?card'
  async function share() {
    if (navigator.share) {
      try { await navigator.share({ title: name, url }); return }
      catch (error) { if (error.name === 'AbortError') return }
    }
    try { await navigator.clipboard.writeText(url); setMessage('Link copied') }
    catch { setMessage(url) }
  }
  return <>
    <div className="identity">
      <div>
        <h1>{name}</h1>
        <p>Computer Engineering · TCET</p>
        <a href={'mailto:' + contact.email}>{contact.email}</a>
        <div className="profiles"><a href={contact.linkedin}>LinkedIn ↗</a><a href={contact.github}>GitHub ↗</a></div>
      </div>
      <Suspense fallback={<span style={{ width:162, height:162 }}/>}>
        <QRCode value={vcard} size={162} marginSize={4} title="Scan to save contact"/>
      </Suspense>
    </div>
    <div className="actions">
      <a className="pill" download="Arnav-Bhanage.vcf" href={'data:text/vcard;charset=utf-8,' + encodeURIComponent(vcard)}><ContactRound size={17}/>Save contact</a>
      <button className="pill" onClick={share}><Share2 size={16}/>Share card</button>
    </div>
    <output>{message}</output>
  </>
}

function Missing() {
  const [angle, setAngle] = useState(0)
  const found = angle % 360 === 270
  return <>
    <h1>Page not found</h1>
    <div className="lost">4<button aria-label="Rotate compass" onClick={() => setAngle(angle + 90)}>
      <span style={{ rotate: (angle + 90) + 'deg' }}>↑</span></button>4</div>
    <p aria-live="polite">{found ? 'North found. Back on course.' : 'Turn the compass to point north.'}</p>
    <div className="actions">
      <a className="pill" href="/#projects">Explore projects</a>
      {found && <button className="pill" onClick={() => setAngle(0)}><RotateCw size={16}/>Reset</button>}
    </div>
  </>
}

function Changelog() {
  return <>
    <h1>Changelog</h1>
    <p>v{version} · Flight and navigation</p>
    <ul>
      <li>Rebuilt the drone assembly with new lettering and an aircraft you can rotate.</li>
      <li>Added quick links under my name, a mobile section menu and animated project borders.</li>
      <li>Added one-click email copying and direct access to my projects and resume.</li>
    </ul>
    <p>v1.0.0 · Portfolio</p>
    <ul>
      <li>Added keyboard navigation and a reading progress indicator.</li>
      <li>Added a shareable contact card with a QR code and contact download.</li>
      <li>Introduced animated page transitions, section favicons and an interactive 404 page.</li>
    </ul>
  </>
}

export function ExtraPage() {
  useIcon(view, document.documentElement.dataset.theme === 'dark')
  useMagnets()
  const title = { card: 'Business card', changelog: 'Changelog', 404: 'Page not found' }[view]
  return <main className="utility" aria-label={title}>
    <article>
      <a href="/" className="return"><ArrowLeft size={16}/>Portfolio</a>
      {view === 'card' ? <BusinessCard/> : view === 'changelog' ? <Changelog/> : <Missing/>}
    </article>
  </main>
}
