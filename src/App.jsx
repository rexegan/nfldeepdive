import { buildHash, useRoute } from './hooks.js'
import Home from './components/Home.jsx'
import Scoreboard from './components/Scoreboard.jsx'
import Standings from './components/Standings.jsx'
import TeamCard from './components/TeamCard.jsx'
import GameDetail from './components/GameDetail.jsx'
import Leaders from './components/Leaders.jsx'
import SuperBowl from './components/SuperBowl.jsx'
import PlayerDrawer from './components/PlayerDrawer.jsx'
import MyTeamsEditor from './components/MyTeamsEditor.jsx'
import AlertBell, { AlertToasts } from './components/AlertBell.jsx'

const VIEWS = [
  { id: '', label: 'Home' },
  { id: 'scores', label: 'Scores' },
  { id: 'standings', label: 'Standings' },
  { id: 'leaders', label: 'League Leaders' },
  { id: 'superbowl', label: 'Super Bowl' },
]

export default function App() {
  const route = useRoute()
  const view = VIEWS.some((v) => v.id === route.view) ? route.view : ''

  return (
    <div className="app">
      <header className="top">
        <a href="#/" className="brand">
          <span className="brand-mark">NFL</span>
          <span className="brand-name">Deep Dive</span>
        </a>
        <nav className="sports" aria-label="Views">
          {VIEWS.map((v) => (
            <a key={v.id} href={buildHash(v.id)} className={v.id === view ? 'on' : ''}>
              {v.label}
            </a>
          ))}
        </nav>
        <AlertBell />
      </header>
      <AlertToasts />

      <main>
        {view === '' && <Home />}
        {view === 'scores' && <Scoreboard params={route.params} />}
        {view === 'standings' && <Standings params={route.params} />}
        {view === 'leaders' && <Leaders params={route.params} />}
        {view === 'superbowl' && <SuperBowl params={route.params} />}
      </main>

      <GameDetail />
      <TeamCard />
      <PlayerDrawer />
      <MyTeamsEditor />

      <footer className="foot">
        Data from ESPN's public scoreboard feeds. Followed teams are saved in this browser.
      </footer>
    </div>
  )
}
