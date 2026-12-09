import { useState } from 'react'
import { DIVISIONS, divisionMembers, fetchStandings } from '../api.js'
import { buildHash, useData } from '../hooks.js'
import { SearchBox, matchesTeam } from './Search.jsx'
import TeamLogo from './TeamLogo.jsx'
import TeamName from './TeamName.jsx'
import { ErrorBox, Loading } from './Status.jsx'

const LEVELS = [
  { id: 'divisions', label: 'Divisions' },
  { id: 'conference', label: 'Conference (playoff seeds)' },
]

export default function Standings({ params }) {
  const level = LEVELS.some((l) => l.id === params.level) ? params.level : 'divisions'
  const division = params.d
  const { data, error, loading, refresh } = useData(
    async () => {
      const [groups, members] = await Promise.all([fetchStandings(level), division ? divisionMembers(division) : null])
      return members
        ? groups
            .map((g) => ({ ...g, entries: g.entries.filter((e) => members.has(String(e.team.id))) }))
            .filter((g) => g.entries.length)
        : groups
    },
    [level, division],
  )
  const [query, setQuery] = useState('')

  const groups = (data ?? [])
    .map((g) => ({
      ...g,
      entries: g.entries
        .filter((e) => matchesTeam(e.team, query))
        // Conference view is a seed list: 1 first, unseeded teams last.
        .sort((a, b) => (level === 'conference' ? (a.seed ?? 99) - (b.seed ?? 99) : 0)),
    }))
    .filter((g) => g.entries.length)

  return (
    <section>
      <div className="toolbar">
        <div className="seg">
          {LEVELS.map((l) => (
            <button
              key={l.id}
              className={l.id === level ? 'on' : ''}
              onClick={() => (window.location.hash = buildHash('standings', { ...params, level: l.id }))}
            >
              {l.label}
            </button>
          ))}
        </div>
        <select
          aria-label="Division"
          value={division ?? ''}
          onChange={(e) => (window.location.hash = buildHash('standings', { ...params, d: e.target.value || null }))}
        >
          <option value="">All teams</option>
          {['AFC', 'NFC'].map((c) => (
            <optgroup key={c} label={c === 'AFC' ? 'American Football Conference' : 'National Football Conference'}>
              {DIVISIONS.filter((x) => x.startsWith(c)).map((x) => (
                <option key={x} value={x}>
                  {x}
                </option>
              ))}
            </optgroup>
          ))}
        </select>
        <SearchBox value={query} onChange={setQuery} />
      </div>

      {loading && <Loading label="Loading standings…" />}
      {error && <ErrorBox error={error} onRetry={refresh} />}
      {data && !groups.length && (
        <div className="state">{query ? 'No teams match that search.' : 'No standings available yet.'}</div>
      )}

      {level === 'conference' && (
        <p className="seed-key muted">
          <span className="seed-dot in" /> Seeds 1–7 make the playoffs (1–4 are division winners). Ranked by seed, best first.
        </p>
      )}

      <div className={`standings-grid${level === 'conference' ? ' wide' : ''}`}>
        {groups.map((g) => (
          <div key={g.id} className="conf-card">
            <h3>{g.name}</h3>
            <table className="standings">
              <thead>
                <tr>
                  {level === 'conference' && <th className="c-seed">#</th>}
                  <th className="left">Team</th>
                  <th className="c-rec">W-L-T</th>
                  <th className="c-sm">Div</th>
                  <th className="c-sm">Conf</th>
                  <th className="c-sm">PF</th>
                  <th className="c-sm">PA</th>
                  <th className="c-diff">Diff</th>
                  <th className="c-sm">Strk</th>
                </tr>
              </thead>
              <tbody>
                {g.entries.map((e) => (
                  <tr key={e.team.id} className={level === 'conference' ? (e.seed <= 7 ? 'in' : 'out') + (e.seed === 7 ? ' cut' : '') : undefined}>
                    {level === 'conference' && (
                      <td>
                        <span className="seed-badge">{e.seed ?? ''}</span>
                      </td>
                    )}
                    <td className="left">
                      <span className="team-inline">
                        <TeamLogo src={e.team.logo} size={20} />
                        <TeamName team={e.team} />
                      </span>
                    </td>
                    <td>{e.overall}</td>
                    <td>{e.div}</td>
                    <td>{e.conf}</td>
                    <td>{e.pf}</td>
                    <td>{e.pa}</td>
                    <td>{e.diff}</td>
                    <td>{e.streak}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        ))}
      </div>
    </section>
  )
}
