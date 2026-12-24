import { useState } from 'react'
import { fetchHallOfFame, fetchTeams, fetchTopPicks } from '../api.js'
import { buildHash, useData } from '../hooks.js'
import { SUPER_BOWL_LIST, fmtDate } from '../superbowls.js'
import TeamLogo from './TeamLogo.jsx'
import { ErrorBox, Loading } from './Status.jsx'

/** Full detail on each championship, for every team or just one (by ESPN abbreviation). */
export function WinList({ abbr }) {
  const wins = [...SUPER_BOWL_LIST]
    .reverse()
    .filter((s) => !abbr || s.winner.logo.endsWith(`/${abbr.toLowerCase()}.png`))
  if (!wins.length) return <p className="muted">No Super Bowl titles yet.</p>
  return (
    <ul className="hx-wins">
      {wins.map((s) => (
        <li key={s.numeral} className="sb-card">
          <div className="hx-win-head">
            <TeamLogo src={s.winner.logo} size={32} />
            <div>
              <strong>
                Super Bowl {s.numeral}: {s.winner.name} {s.winner.score}, {s.loser.name} {s.loser.score}
              </strong>
              <span className="muted tiny">
                {fmtDate(s.date)} · {s.stadium}, {s.city}
              </span>
            </div>
          </div>
          <p>{s.story}</p>
          <p className="tiny">
            <strong>MVP:</strong> {s.mvp} ({s.mvpPos}) · <strong>Halftime:</strong> {s.halftime}
          </p>
          <a href={buildHash('superbowl', { g: s.numeral })}>Full deep dive ›</a>
        </li>
      ))}
    </ul>
  )
}

export function TopPicks() {
  const { data, error, loading, refresh } = useData(async () => {
    const [picks, teams] = await Promise.all([fetchTopPicks(), fetchTeams().catch(() => [])])
    const byId = new Map(teams.map((t) => [String(t.id), t]))
    return picks.map((p) => ({ ...p, team: byId.get(p.teamId) }))
  }, [])
  if (loading) return <Loading label="Loading draft history…" />
  if (error) return <ErrorBox error={error} onRetry={refresh} />
  if (!data.length) return <p className="muted">Draft history isn't available right now.</p>
  return (
    <ul className="hx-rows">
      {data.map((p) => (
        <li key={p.year}>
          <span className="hx-year">{p.year}</span>
          <TeamLogo src={p.team?.logo} size={28} />
          <span className="hx-main">
            <strong>{p.name}</strong>
            <span className="muted tiny">
              {[p.pos, p.college, p.team && `drafted by ${p.team.fullName}`].filter(Boolean).join(' · ')}
            </span>
          </span>
        </li>
      ))}
    </ul>
  )
}

export function HallOfFame() {
  const { data, loading } = useData(fetchHallOfFame, [])
  const [query, setQuery] = useState('')
  if (loading) return <Loading label="Loading the Hall of Fame…" />
  if (!data?.length) return <p className="muted">The Hall of Fame list isn't available right now.</p>
  const q = query.trim().toLowerCase()
  const shown = data.filter((m) => !q || `${m.name} ${m.position} ${m.year}`.toLowerCase().includes(q))
  const years = [...new Set(shown.map((m) => m.year))]
  return (
    <>
      <div className="toolbar">
        <input
          className="search"
          type="search"
          placeholder="Find a name, position or year"
          aria-label="Search the Hall of Fame"
          value={query}
          onChange={(e) => setQuery(e.target.value)}
        />
        <span className="muted tiny">
          {shown.length} of {data.length} members · {data[0].year} to {data.at(-1).year}
        </span>
      </div>
      {years.map((y) => {
        const members = shown.filter((m) => m.year === y)
        return (
          <section key={y} className="sb-card">
            <h2>
              Class of {y} <span className="muted tiny">· {members.length}</span>
            </h2>
            <ul className="hx-hof">
              {members.map((m) => (
                <li key={m.name}>
                  <strong>{m.name}</strong>
                  <span className="muted tiny">{[m.position, m.teams.join(', ')].filter(Boolean).join(' · ')}</span>
                </li>
              ))}
            </ul>
          </section>
        )
      })}
      {!shown.length && <div className="state">No Hall of Famers match that search.</div>}
    </>
  )
}
