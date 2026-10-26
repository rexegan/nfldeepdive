import { useEffect } from 'react'
import { closePlayer, useOpenPlayer } from '../team.js'
import { PlayerView } from './Roster.jsx'

// A player's page in its own drawer, opened from leaderboards.
export default function PlayerDrawer() {
  const player = useOpenPlayer()

  useEffect(() => {
    if (!player) return
    const onKey = (e) => e.key === 'Escape' && closePlayer()
    window.addEventListener('keydown', onKey)
    document.body.style.overflow = 'hidden'
    return () => {
      window.removeEventListener('keydown', onKey)
      document.body.style.overflow = ''
    }
  }, [player])

  if (!player) return null
  return (
    <div className="tc-overlay" onClick={closePlayer}>
      <aside className="tc-panel gd-panel" role="dialog" aria-modal="true" aria-label={player.name} onClick={(e) => e.stopPropagation()}>
        <button className="tc-close" onClick={closePlayer} aria-label="Close">
          ×
        </button>
        <PlayerView key={player.id} player={player} onBack={closePlayer} />
      </aside>
    </div>
  )
}
