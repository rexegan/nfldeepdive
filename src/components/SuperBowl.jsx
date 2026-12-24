import { useEffect, useState } from 'react'
import { fetchWiki } from '../api.js'
import { buildHash } from '../hooks.js'
import { SUPER_BOWL_LIST, fmtDate, formatAd, sbByNumeral, titlesByTeam } from '../superbowls.js'
import TeamLogo from './TeamLogo.jsx'
import { HallOfFame, TopPicks, WinList } from './History.jsx'

const NEWEST_FIRST = [...SUPER_BOWL_LIST].reverse()
const adPerSecond = (k) => `$${Math.round((k * 1000) / 30).toLocaleString()}`

const ordinal = (n) => {
  const s = ['th', 'st', 'nd', 'rd']
  const v = n % 100
  return `${n}${s[(v - 20) % 10] || s[v] || s[0]}`
}

/** How many Super Bowls this franchise had won by (and including) game n. */
const titleNumber = (logo, n) => SUPER_BOWL_LIST.filter((s) => s.n <= n && s.winner.logo === logo).length

function Hero({ sb, onBack }) {
  return (
    <div className="sb-hero">
      <div className="sb-hero-top">
        <button className="link-btn" onClick={onBack}>
          ‹ All Super Bowls
        </button>
        <span className="muted">{fmtDate(sb.date)}</span>
      </div>
      <h1>
        Super Bowl {sb.numeral}
        <small> · {sb.season} season</small>
      </h1>
      <div className="sb-score">
        <div className="sb-side win">
          <TeamLogo src={sb.winner.logo} size={64} />
          <span className="sb-tname">{sb.winner.name}</span>
          <strong>{sb.winner.score}</strong>
          <span className="sb-tag">🏆 Champion</span>
        </div>
        <span className="sb-dash">–</span>
        <div className="sb-side">
          <TeamLogo src={sb.loser.logo} size={64} />
          <span className="sb-tname">{sb.loser.name}</span>
          <strong>{sb.loser.score}</strong>
        </div>
      </div>
      <p className="sb-venue muted">
        {sb.stadium} · {sb.city}
      </p>
    </div>
  )
}

function Fact({ label, children, wide }) {
  return (
    <div className={`sb-fact${wide ? ' wide' : ''}`}>
      <span className="label">{label}</span>
      <strong>{children}</strong>
    </div>
  )
}

function DeepDive({ sb }) {
  const [wiki, setWiki] = useState(undefined)
  useEffect(() => {
    let live = true
    setWiki(undefined)
    fetchWiki(sb.wiki).then((w) => live && setWiki(w))
    return () => {
      live = false
    }
  }, [sb.wiki])

  const wTitle = titleNumber(sb.winner.logo, sb.n)
  const lPrior = SUPER_BOWL_LIST.filter((s) => s.n < sb.n && s.winner.logo === sb.loser.logo).length
  const closest = sb.margin <= 3
  return (
    <>
      <div className="sb-facts">
        <Fact label="Final">
          {sb.winner.name} {sb.winner.score}, {sb.loser.name} {sb.loser.score}
        </Fact>
        <Fact label="Winning margin">
          {sb.margin} {sb.margin === 1 ? 'point' : 'points'}
          {closest && ' · nail-biter'}
          {sb.margin >= 30 && ' · blowout'}
        </Fact>
        <Fact label="Total points">{sb.total}</Fact>
        <Fact label="MVP">
          {sb.mvp} <span className="muted">({sb.mvpPos})</span>
        </Fact>
        <Fact label="Champion's title">
          {ordinal(wTitle)} Super Bowl win
        </Fact>
        <Fact label="Runner-up">
          {lPrior ? `Had ${lPrior} ${lPrior === 1 ? 'title' : 'titles'} before this` : 'Still seeking a first title'}
        </Fact>
        <Fact label="Played at">{sb.stadium}</Fact>
        <Fact label="City">{sb.city}</Fact>
        <Fact label="Date">{fmtDate(sb.date)}</Fact>
        <Fact label="Broadcast">{sb.network}</Fact>
      </div>

      <section className="sb-card">
        <h2>The story of the game</h2>
        <p>{sb.story}</p>
        {sb.extra && <span className="sb-chip">{sb.extra}</span>}
      </section>

      <section className="sb-card">
        <h2>From the history books</h2>
        {wiki === undefined && <p className="muted">Loading…</p>}
        {wiki === null && <p className="muted">The long-form write-up couldn't load right now.</p>}
        {wiki && (
          <div className="sb-wiki">
            {wiki.thumb && <img src={wiki.thumb} alt="" loading="lazy" />}
            <div>
              <p>{wiki.extract}</p>
              {wiki.link && (
                <a href={wiki.link} target="_blank" rel="noreferrer">
                  Read the full game recap on Wikipedia ›
                </a>
              )}
            </div>
          </div>
        )}
      </section>
    </>
  )
}

function AdChart({ current }) {
  const max = Math.max(...SUPER_BOWL_LIST.map((s) => s.ad))
  return (
    <div className="sb-adchart" aria-label="30-second ad price by year">
      {SUPER_BOWL_LIST.map((s) => (
        <a
          key={s.numeral}
          href={buildHash('superbowl', { g: s.numeral, t: 'facts' })}
          title={`Super Bowl ${s.numeral} (${s.season + 1}): ${formatAd(s.ad)}`}
          className={s.numeral === current ? 'on' : ''}
          style={{ height: `${Math.max(3, (s.ad / max) * 100)}%` }}
        />
      ))}
    </div>
  )
}

function FunFacts({ sb }) {
  const [pbp, ...analysts] = sb.call
  const rank = [...SUPER_BOWL_LIST].sort((a, b) => b.ad - a.ad).findIndex((s) => s.n === sb.n) + 1
  const first = SUPER_BOWL_LIST[0].ad
  return (
    <>
      <section className="sb-card sb-ad">
        <span className="label">30-second commercial</span>
        <div className="sb-adprice">{formatAd(sb.ad)}</div>
        <p className="muted">
          That is about {adPerSecond(sb.ad)} per second of airtime. Priced {(sb.ad / first).toFixed(sb.ad / first >= 10 ? 0 : 1)}× what a
          30-second spot cost in the very first game ({formatAd(first)}).
          {rank <= 5 && ` One of the five priciest spots on record.`}
        </p>
        <AdChart current={sb.numeral} />
        <div className="sb-adaxis muted">
          <span>Super Bowl I</span>
          <span>tap a bar to jump to that game</span>
          <span>LX</span>
        </div>
        {sb.numeral === 'LX' && (
          <p className="tiny muted">The LX rate is approximate; networks quote it in a range.</p>
        )}
      </section>

      <section className="sb-card">
        <h2>🎤 Halftime show</h2>
        <p className="sb-big">{sb.halftime}</p>
      </section>

      <section className="sb-card">
        <h2>🎙️ Broadcast team</h2>
        <p className="muted">{sb.network}</p>
        <ol className="sb-booth">
          <li>
            <span className="label">Play-by-play</span>
            <strong>{pbp}</strong>
          </li>
          {analysts.map((a, i) => (
            <li key={a}>
              <span className="label">{i === 0 && analysts.length === 1 ? 'Analyst' : i === 0 ? 'Analyst' : 'Also in the booth'}</span>
              <strong>{a}</strong>
            </li>
          ))}
        </ol>
        {sb.network.includes('+') && (
          <p className="tiny muted">The first game was carried by both CBS and NBC. CBS's pair listed first, then NBC's.</p>
        )}
      </section>

      <section className="sb-card">
        <h2>Also worth knowing</h2>
        <ul className="sb-bullets">
          <li>
            <strong>MVP:</strong> {sb.mvp} ({sb.mvpPos})
          </li>
          <li>
            <strong>{sb.margin <= 3 ? 'Decided by' : 'Margin'}:</strong> {sb.margin} {sb.margin === 1 ? 'point' : 'points'}
          </li>
          {sb.extra && (
            <li>
              <strong>Footnote:</strong> {sb.extra}
            </li>
          )}
          <li>
            <strong>Where:</strong> {sb.stadium}, {sb.city}
          </li>
        </ul>
      </section>
    </>
  )
}

const HISTORY = [
  { id: 'wins', label: 'Every Super Bowl Win' },
  { id: 'picks', label: '#1 Draft Picks' },
  { id: 'hof', label: 'Hall of Fame' },
]

function History({ section }) {
  return (
    <>
      <div className="seg ld-tabs" role="tablist">
        {HISTORY.map((h) => (
          <a key={h.id} className={h.id === section ? 'on' : ''} href={buildHash('superbowl', { v: 'facts', s: h.id })}>
            {h.label}
          </a>
        ))}
      </div>
      {section === 'picks' ? <TopPicks /> : section === 'hof' ? <HallOfFame /> : <WinList />}
    </>
  )
}

function Winners() {
  return (
    <div className="sb-grid">
      {NEWEST_FIRST.map((s) => (
        <a key={s.numeral} className="sb-tile" href={buildHash('superbowl', { g: s.numeral })}>
          <div className="sb-tile-head">
            <strong>Super Bowl {s.numeral}</strong>
            <span className="muted">{s.season + 1}</span>
          </div>
          <div className="sb-tile-row win">
            <TeamLogo src={s.winner.logo} size={28} />
            <span>{s.winner.name}</span>
            <b>{s.winner.score}</b>
          </div>
          <div className="sb-tile-row">
            <TeamLogo src={s.loser.logo} size={28} />
            <span>{s.loser.name}</span>
            <b>{s.loser.score}</b>
          </div>
          <div className="sb-tile-foot muted">
            MVP · {s.mvp}
          </div>
        </a>
      ))}
    </div>
  )
}

function ByTeam() {
  const rows = titlesByTeam()
  return (
    <div className="sb-teams">
      {rows.map((t) => (
        <div key={t.logo} className="sb-trow">
          <TeamLogo src={t.logo} size={30} />
          <div className="sb-tinfo">
            <strong>{t.name}</strong>
            <span className="muted tiny">
              {t.titles.length ? t.titles.map((n) => (
                <a key={n} href={buildHash('superbowl', { g: n })}>
                  {n}
                </a>
              )) : 'No titles'}
            </span>
          </div>
          <span className="sb-count">
            <b>{t.titles.length}</b> W · <b>{t.losses}</b> L
          </span>
        </div>
      ))}
    </div>
  )
}

export default function SuperBowl({ params }) {
  const sb = params.g ? sbByNumeral(params.g) : null
  const sub = sb ? (params.t === 'facts' ? 'facts' : 'deep') : ['teams', 'facts'].includes(params.v) ? params.v : 'winners'
  const go = (next) => {
    window.location.hash = buildHash('superbowl', next)
  }
  const idx = sb ? sb.n - 1 : -1

  return (
    <section className="superbowl">
      {!sb && (
        <div className="ld-hero sb-banner">
          <h1>🏆 Super Bowl</h1>
          <p>Every championship game from Super Bowl I to LX: scores, MVPs, ad prices, halftime shows and broadcast crews.</p>
        </div>
      )}

      {!sb && (
        <div className="seg ld-tabs" role="tablist">
          <button className={sub === 'winners' ? 'on' : ''} onClick={() => go({})}>
            Super Bowl Winners
          </button>
          <button className={sub === 'teams' ? 'on' : ''} onClick={() => go({ v: 'teams' })}>
            By Team
          </button>
          <button className={sub === 'facts' ? 'on' : ''} onClick={() => go({ v: 'facts' })}>
            Fun Facts
          </button>
        </div>
      )}

      {!sb && sub === 'winners' && <Winners />}
      {!sb && sub === 'teams' && <ByTeam />}
      {!sb && sub === 'facts' && <History section={HISTORY.some((h) => h.id === params.s) ? params.s : 'wins'} />}

      {sb && (
        <>
          <Hero sb={sb} onBack={() => go({})} />
          <div className="sb-nav">
            <div className="seg ld-tabs" role="tablist">
              <button className={sub === 'deep' ? 'on' : ''} onClick={() => go({ g: sb.numeral })}>
                Deep Dive
              </button>
              <button className={sub === 'facts' ? 'on' : ''} onClick={() => go({ g: sb.numeral, t: 'facts' })}>
                Fun Facts
              </button>
            </div>
            <div className="sb-step">
              <button
                className="btn"
                disabled={idx <= 0}
                onClick={() => go({ g: SUPER_BOWL_LIST[idx - 1].numeral, t: params.t })}
              >
                ‹ {idx > 0 ? SUPER_BOWL_LIST[idx - 1].numeral : ''}
              </button>
              <button
                className="btn"
                disabled={idx >= SUPER_BOWL_LIST.length - 1}
                onClick={() => go({ g: SUPER_BOWL_LIST[idx + 1].numeral, t: params.t })}
              >
                {idx < SUPER_BOWL_LIST.length - 1 ? SUPER_BOWL_LIST[idx + 1].numeral : ''} ›
              </button>
            </div>
          </div>
          {sub === 'deep' ? <DeepDive sb={sb} /> : <FunFacts sb={sb} />}
        </>
      )}
    </section>
  )
}
