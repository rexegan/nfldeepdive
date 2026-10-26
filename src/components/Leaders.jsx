import { useMemo, useState } from 'react'
import { buildHash, useData } from '../hooks.js'
import { openPlayer } from '../team.js'
import {
  HEADLINES,
  SECTIONS,
  fmt,
  gamesOf,
  insights,
  loadAll,
  maxGames,
  pace,
  qualifierNote,
  rankBoard,
  sectionById,
  val,
} from '../leaders.js'
import { Headshot } from './Roster.jsx'
import TeamLogo from './TeamLogo.jsx'
import { ErrorBox, Loading } from './Status.jsx'

const GROUP_NAMES = {
  general: '',
  passing: 'Passing',
  rushing: 'Rushing',
  receiving: 'Receiving',
  kicking: 'Kicking',
  defensive: 'Tackling',
  defensiveinterceptions: 'Interceptions',
}

const thisSeason = () => {
  const d = new Date()
  return d.getMonth() >= 2 ? d.getFullYear() : d.getFullYear() - 1
}

const teamStyle = (p) => ({ '--team': p.team.color ?? '#64748b' })
const show = (p, board) => fmt(val(p, board.key), board.dec ?? 0, board.suffix ?? '')
const open = (p) => openPlayer({ id: p.id, name: p.name, position: p.pos })

function Photo({ p, size = 56 }) {
  return (
    <span className="ld-photo" style={teamStyle(p)}>
      <Headshot src={p.headshot} name={p.name} size={size} />
    </span>
  )
}

function PlayerLink({ p, children }) {
  return (
    <button className="team-link ld-name" onClick={() => open(p)}>
      {children ?? p.name}
    </button>
  )
}

function Meta({ p }) {
  return (
    <span className="ld-meta muted">
      <TeamLogo src={p.team.logo} size={14} /> {p.team.abbr} · {p.pos}
    </span>
  )
}

// ---------- overview ----------

function Headline({ data, h, onSection }) {
  const section = sectionById(h.section)
  const board = section.boards.find((b) => b.key === h.board)
  const rows = rankBoard(data[section.id], board, null, 3)
  if (!rows.length) return null
  const [first, ...rest] = rows
  return (
    <article className="ld-headline" style={teamStyle(first)}>
      <header>
        <span className="ld-cat">{board.label}</span>
        <button className="link-btn" onClick={() => onSection(section.id)}>
          {section.icon} {section.label} ›
        </button>
      </header>
      <div className="ld-king">
        <Photo p={first} size={72} />
        <div className="ld-king-text">
          <strong className="ld-big">{show(first, board)}</strong>
          <PlayerLink p={first} />
          <Meta p={first} />
        </div>
      </div>
      <ol className="ld-runners">
        {rest.map((p, i) => (
          <li key={p.id}>
            <span className="ld-rank">{i + 2}</span>
            <PlayerLink p={p}>{p.short}</PlayerLink>
            <span className="muted">{p.team.abbr}</span>
            <strong>{show(p, board)}</strong>
          </li>
        ))}
      </ol>
    </article>
  )
}

// ---------- section pieces ----------

function Podium({ section, data, filter }) {
  const rows = rankBoard(data, section.primary, filter, 3)
  if (!rows.length) return null
  return (
    <div className="ld-podium">
      {rows.map((p, i) => (
        <article key={p.id} className={`ld-pod ld-pod-${i + 1}`} style={teamStyle(p)}>
          <span className="ld-medal">{['🥇', '🥈', '🥉'][i]}</span>
          <Photo p={p} size={i === 0 ? 96 : 64} />
          <div className="ld-pod-text">
            <PlayerLink p={p} />
            <Meta p={p} />
            <strong className="ld-big">{show(p, section.primary)}</strong>
            <span className="ld-cat">{section.primary.label}</span>
            <div className="ld-minis">
              {section.mini.map((m) => (
                <span key={m.key}>
                  <b>{show(p, m)}</b> {m.label}
                </span>
              ))}
              {pace(p, section.primary.key) != null && (
                <span title="Projected over 17 games at the current rate">
                  <b>{fmt(pace(p, section.primary.key))}</b> 17-game pace
                </span>
              )}
            </div>
          </div>
        </article>
      ))}
    </div>
  )
}

function Board({ data, board, filter }) {
  const rows = rankBoard(data, board, filter, 10)
  if (!rows.length) return null
  const max = val(rows[0], board.key) || 1
  return (
    <article className="ld-board">
      <h4>{board.label}</h4>
      {qualifierNote(board) && <p className="muted tiny">{qualifierNote(board)}</p>}
      <ol>
        {rows.map((p, i) => (
          <li key={p.id} style={teamStyle(p)}>
            <span className="ld-rank">{i + 1}</span>
            <Headshot src={p.headshot} name={p.name} size={34} />
            <span className="ld-who">
              <PlayerLink p={p} />
              <Meta p={p} />
            </span>
            <strong>{show(p, board)}</strong>
            <span className="ld-bar" style={{ width: `${Math.max(4, (val(p, board.key) / max) * 100)}%` }} />
          </li>
        ))}
      </ol>
    </article>
  )
}

function StatTable({ section, data, filter }) {
  const defs = useMemo(() => Object.values(data.defs).flat(), [data.defs])
  const cols = section.columns.map((key) => ({ key, def: defs.find((d) => d.key === key) })).filter((c) => c.def || c.key.endsWith('gamesPlayed'))
  const groups = cols.reduce((acc, c) => {
    const name = GROUP_NAMES[c.key.split('.')[0]] ?? ''
    if (acc.at(-1)?.name === name) acc.at(-1).span++
    else acc.push({ name, span: 1 })
    return acc
  }, [])
  const [sort, setSort] = useState({ key: section.primary.key, dir: -1 })
  const [query, setQuery] = useState('')

  const rows = useMemo(() => {
    const q = query.trim().toLowerCase()
    return data.players
      .filter((p) => !filter || filter === 'All' || p.pos === filter)
      .filter((p) => !q || `${p.name} ${p.team.name} ${p.team.abbr}`.toLowerCase().includes(q))
      .filter((p) => val(p, sort.key) != null)
      .sort((a, b) => sort.dir * ((val(a, sort.key) ?? -Infinity) - (val(b, sort.key) ?? -Infinity)))
      .slice(0, 60)
  }, [data.players, filter, query, sort])

  const head = (c) => {
    const on = sort.key === c.key
    return (
      <th
        key={c.key}
        className={`ld-sortable${on ? ' on' : ''}`}
        title={c.def?.name ?? 'Games played'}
        onClick={() => setSort({ key: c.key, dir: on ? -sort.dir : -1 })}
      >
        {c.def?.label ?? 'GP'}
        {on && (sort.dir < 0 ? ' ▼' : ' ▲')}
      </th>
    )
  }

  return (
    <section className="ld-table-block">
      <div className="heading-row">
        <h3>Full stats</h3>
        <input className="search" type="search" placeholder="Find a player or team" value={query} onChange={(e) => setQuery(e.target.value)} />
      </div>
      <p className="muted tiny">Tap a column to sort. Hover a heading for the full name. Showing the top {rows.length}.</p>
      <div className="table-scroll">
        <table className="standings ld-table">
          <thead>
            <tr className="ld-groups">
              <th colSpan={3} />
              {groups.map((g) => (
                <th key={g.name} colSpan={g.span}>
                  {g.name}
                </th>
              ))}
            </tr>
            <tr>
              <th className="left">#</th>
              <th className="left">Player</th>
              <th className="left">Team</th>
              {cols.map(head)}
            </tr>
          </thead>
          <tbody>
            {rows.map((p, i) => (
              <tr key={p.id}>
                <td className="left muted">{i + 1}</td>
                <td className="left">
                  <span className="team-inline">
                    <Headshot src={p.headshot} name={p.name} size={26} />
                    <PlayerLink p={p} />
                    <span className="muted tiny">{p.pos}</span>
                  </span>
                </td>
                <td className="left">
                  <span className="team-inline">
                    <TeamLogo src={p.team.logo} size={18} /> {p.team.abbr}
                  </span>
                </td>
                {cols.map((c) => (
                  <td key={c.key} className={sort.key === c.key ? 'ld-hot' : ''}>
                    {p.stats[c.key.replace(/^[^.]+/, (x) => x.toLowerCase())]?.d || '—'}
                  </td>
                ))}
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </section>
  )
}

function Section({ section, data }) {
  const [filter, setFilter] = useState('All')
  const facts = useMemo(() => insights(section.id, data), [section.id, data])
  const games = maxGames(data.players)
  return (
    <div className="ld-section">
      <p className="muted">{section.blurb}</p>
      {section.positionFilters && (
        <div className="seg small">
          {section.positionFilters.map((f) => (
            <button key={f} className={f === filter ? 'on' : ''} onClick={() => setFilter(f)}>
              {f === 'All' ? 'WR + TE' : f === 'WR' ? 'Wide receivers' : 'Tight ends'}
            </button>
          ))}
        </div>
      )}
      {!data.players.length && <div className="state">No stats posted for this season yet.</div>}
      <Podium section={section} data={data} filter={filter} />

      {facts.length > 0 && (
        <section className="ld-dive">
          <h3>🔬 Deep dive</h3>
          <ul>
            {facts.map((f) => (
              <li key={f.text}>
                <span>{f.icon}</span>
                <p>{f.text}</p>
              </li>
            ))}
          </ul>
          {games > 0 && <p className="muted tiny">Based on up to {games} games played. Pace projects a 17-game season.</p>}
        </section>
      )}

      <div className="ld-boards">
        {section.boards.map((b) => (
          <Board key={b.key} data={data} board={b} filter={filter} />
        ))}
      </div>

      <StatTable key={`${section.id}-${filter}`} section={section} data={data} filter={filter} />
    </div>
  )
}

// ---------- page ----------

export default function Leaders({ params }) {
  const current = thisSeason()
  const season = Number(params.y) || current
  const seasonType = params.t === '3' ? 3 : 2
  const tab = params.s ?? 'all'
  const { data, error, loading, refresh } = useData(
    ({ fresh }) => loadAll({ season, seasonType }, { fresh }),
    [season, seasonType],
  )
  const go = (next) => {
    window.location.hash = buildHash('leaders', { ...params, ...next })
  }
  const section = sectionById(tab)

  return (
    <section className="leaders">
      <div className="ld-hero">
        <h1>🏆 League Leaders</h1>
        <p>
          The best in the NFL, ranked by the numbers: passing, rushing, receiving, kicking and defense, with a deep dive on what
          the stats really say.
        </p>
      </div>

      <div className="toolbar">
        <select aria-label="Season" value={season} onChange={(e) => go({ y: Number(e.target.value) === current ? null : e.target.value })}>
          {Array.from({ length: 8 }, (_, i) => current - i).map((y) => (
            <option key={y} value={y}>
              {y} season
            </option>
          ))}
        </select>
        <div className="seg small">
          <button className={seasonType === 2 ? 'on' : ''} onClick={() => go({ t: null })}>
            Regular season
          </button>
          <button className={seasonType === 3 ? 'on' : ''} onClick={() => go({ t: '3' })}>
            Playoffs
          </button>
        </div>
      </div>

      <div className="seg ld-tabs" role="tablist">
        <button className={tab === 'all' ? 'on' : ''} onClick={() => go({ s: null })}>
          ⭐ Overview
        </button>
        {SECTIONS.map((s) => (
          <button key={s.id} className={s.id === tab ? 'on' : ''} onClick={() => go({ s: s.id })}>
            {s.icon} {s.label}
          </button>
        ))}
      </div>

      {loading && <Loading label="Crunching the league's numbers…" />}
      {error && !data && <ErrorBox error={error} onRetry={refresh} />}

      {data && !section && (
        <div className="ld-overview">
          {HEADLINES.map((h) => (
            <Headline key={h.board} data={data.sections} h={h} onSection={(s) => go({ s })} />
          ))}
          {SECTIONS.every((s) => !data.sections[s.id].players.length) && (
            <div className="state">No stats posted for this {seasonType === 3 ? 'postseason' : 'season'} yet.</div>
          )}
        </div>
      )}
      {data && section && <Section key={`${section.id}-${season}-${seasonType}`} section={section} data={data.sections[section.id]} />}

      <p className="muted tiny ld-foot">
        Stats from ESPN. Rate stats only count qualified players. Games played: {data ? gamesOf(data.sections.qb.players[0] ?? { stats: {} }) || '—' : '—'}
        {' '}for the top passer.
      </p>
    </section>
  )
}
