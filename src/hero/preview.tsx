import { createRoot } from 'react-dom/client'
import { DroneHero } from './DroneHero'
import '../waves.css'

const params = new URLSearchParams(location.search)
document.documentElement.dataset.theme = params.get('theme') || 'light'
createRoot(document.getElementById('root')!).render(
  <>
    <div className="waves">
      <div className="wave sky" />
      <div className="wave swell" />
      <div className="wave crest" />
    </div>
    <DroneHero name={params.get('name') || 'Arnav Bhanage'}>
      <p>
        Computer Engineering student at TCET
        <br />
        AI intern at Reliance Jio
      </p>
    </DroneHero>
  </>,
)
