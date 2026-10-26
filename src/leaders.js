import { fetchLeaders } from './api.js'

// ---------- stat helpers ----------

/** Numeric value of a 'category.stat' key for a player (null when ESPN has none). */
export const val = (p, key) => {
  const s = p.stats[key.replace(/^[^.]+/, (c) => c.toLowerCase())]
  return s?.v ?? null
}

export function fmt(v, dec = 0, suffix = '') {
  if (v == null || Number.isNaN(v)) return '—'
  return `${v.toLocaleString(undefined, { minimumFractionDigits: dec, maximumFractionDigits: dec })}${suffix}`
}

const GP = 'general.gamesPlayed'
export const gamesOf = (p) => val(p, GP) || 0
export const pace = (p, key, games = 17) => {
  const g = gamesOf(p)
  const v = val(p, key)
  return g && v != null ? Math.round((v / g) * games) : null
}

// ---------- boards: each is a top-10 list ----------

// Rate stats only count players with enough volume, using the NFL's per-team-game
// qualifiers against the most games any player in the list has played.
const QUAL = {
  att: { key: 'passing.passingAttempts', per: 14, note: '14+ attempts per team game' },
  car: { key: 'rushing.rushingAttempts', per: 6.25, note: '6.25+ carries per team game' },
  rec: { key: 'receiving.receptions', per: 1.875, note: '1.9+ catches per team game' },
  fga: { key: 'kicking.fieldGoalAttempts', per: 1, note: '1+ field goal attempt per team game' },
}

const B = (key, label, o = {}) => ({ key, label, ...o })

export const SECTIONS = [
  {
    id: 'qb',
    label: 'Quarterbacks',
    icon: '🎯',
    blurb: 'The league’s passers: volume, efficiency and who is actually winning with their legs.',
    fetches: [{ category: 'offense', sort: 'passing.passingYards:desc', limit: 100 }],
    positions: ['QB'],
    primary: B('passing.passingYards', 'Passing Yards'),
    mini: [
      B('passing.passingTouchdowns', 'TD'),
      B('passing.QBR', 'QBR', { dec: 1 }),
      B('passing.completionPct', 'Cmp', { dec: 1, suffix: '%' }),
    ],
    boards: [
      B('passing.passingYards', 'Passing Yards'),
      B('passing.passingTouchdowns', 'Passing Touchdowns'),
      B('passing.QBR', 'Total QBR', { dec: 1, min: 'att' }),
      B('passing.QBRating', 'Passer Rating', { dec: 1, min: 'att' }),
      B('passing.completions', 'Completions'),
      B('passing.completionPct', 'Completion %', { dec: 1, suffix: '%', min: 'att' }),
      B('passing.yardsPerPassAttempt', 'Yards per Attempt', { dec: 1, min: 'att' }),
      B('passing.passingYardsPerGame', 'Passing Yards per Game', { dec: 1, min: 'att' }),
      B('passing.passingAttempts', 'Pass Attempts'),
      B('rushing.rushingYards', 'QB Rushing Yards'),
    ],
    columns: [
      GP,
      'passing.completions',
      'passing.passingAttempts',
      'passing.completionPct',
      'passing.passingYards',
      'passing.yardsPerPassAttempt',
      'passing.passingYardsPerGame',
      'passing.longPassing',
      'passing.passingTouchdowns',
      'passing.interceptions',
      'passing.sacks',
      'passing.QBR',
      'passing.QBRating',
      'rushing.rushingAttempts',
      'rushing.rushingYards',
      'rushing.rushingTouchdowns',
    ],
  },
  {
    id: 'rb',
    label: 'Running Backs',
    icon: '💨',
    blurb: 'Who’s carrying the ground game: yards, explosiveness and the backs who also catch.',
    fetches: [{ category: 'offense', sort: 'rushing.rushingYards:desc', limit: 100 }],
    positions: ['RB', 'FB'],
    primary: B('rushing.rushingYards', 'Rushing Yards'),
    mini: [
      B('rushing.rushingTouchdowns', 'TD'),
      B('rushing.yardsPerRushAttempt', 'Y/C', { dec: 1 }),
      B('rushing.rushingAttempts', 'Car'),
    ],
    boards: [
      B('rushing.rushingYards', 'Rushing Yards'),
      B('rushing.rushingTouchdowns', 'Rushing Touchdowns'),
      B('rushing.rushingAttempts', 'Carries'),
      B('rushing.yardsPerRushAttempt', 'Yards per Carry', { dec: 1, min: 'car' }),
      B('rushing.rushingYardsPerGame', 'Rushing Yards per Game', { dec: 1, min: 'car' }),
      B('rushing.rushingBigPlays', '20+ Yard Runs'),
      B('rushing.rushingFirstDowns', 'Rushing First Downs'),
      B('rushing.longRushing', 'Longest Run'),
      B('receiving.receptions', 'Receptions (RBs)'),
      B('receiving.receivingYards', 'Receiving Yards (RBs)'),
    ],
    columns: [
      GP,
      'rushing.rushingAttempts',
      'rushing.rushingYards',
      'rushing.yardsPerRushAttempt',
      'rushing.rushingYardsPerGame',
      'rushing.longRushing',
      'rushing.rushingBigPlays',
      'rushing.rushingTouchdowns',
      'rushing.rushingFirstDowns',
      'rushing.rushingFumbles',
      'receiving.receptions',
      'receiving.receivingYards',
      'receiving.receivingTouchdowns',
    ],
  },
  {
    id: 'wr',
    label: 'Receivers',
    icon: '🧤',
    blurb: 'Wide receivers and tight ends: who gets the ball, who catches it, who takes it the distance.',
    fetches: [{ category: 'offense', sort: 'receiving.receivingYards:desc', limit: 100 }],
    positions: ['WR', 'TE'],
    positionFilters: ['All', 'WR', 'TE'],
    primary: B('receiving.receivingYards', 'Receiving Yards'),
    mini: [
      B('receiving.receptions', 'Rec'),
      B('receiving.receivingTouchdowns', 'TD'),
      B('receiving.receivingTargets', 'Tgt'),
    ],
    boards: [
      B('receiving.receivingYards', 'Receiving Yards'),
      B('receiving.receptions', 'Receptions'),
      B('receiving.receivingTouchdowns', 'Receiving Touchdowns'),
      B('receiving.receivingTargets', 'Targets'),
      B('receiving.receivingYardsPerGame', 'Receiving Yards per Game', { dec: 1, min: 'rec' }),
      B('receiving.yardsPerReception', 'Yards per Catch', { dec: 1, min: 'rec' }),
      B('receiving.receivingYardsAfterCatch', 'Yards After Catch'),
      B('receiving.receivingBigPlays', '20+ Yard Catches'),
      B('receiving.receivingFirstDowns', 'Receiving First Downs'),
      B('receiving.longReception', 'Longest Catch'),
    ],
    columns: [
      GP,
      'receiving.receptions',
      'receiving.receivingTargets',
      'receiving.receivingYards',
      'receiving.yardsPerReception',
      'receiving.receivingYardsPerGame',
      'receiving.longReception',
      'receiving.receivingTouchdowns',
      'receiving.receivingBigPlays',
      'receiving.receivingYardsAfterCatch',
      'receiving.receivingFirstDowns',
      'receiving.receivingFumbles',
    ],
  },
  {
    id: 'k',
    label: 'Kickers',
    icon: '🥅',
    blurb: 'Accuracy, range and clutch: every kicker’s field goals and extra points.',
    fetches: [{ category: 'specialTeams', sort: 'kicking.fieldGoalsMade:desc', limit: 60 }],
    positions: ['PK', 'K'],
    primary: B('kicking.fieldGoalsMade', 'Field Goals Made'),
    mini: [
      B('kicking.fieldGoalPct', 'FG', { dec: 1, suffix: '%' }),
      B('kicking.longFieldGoalMade', 'Long'),
      B('kicking.extraPointsMade', 'XPM'),
    ],
    boards: [
      B('kicking.fieldGoalsMade', 'Field Goals Made'),
      B('kicking.fieldGoalPct', 'Field Goal %', { dec: 1, suffix: '%', min: 'fga' }),
      B('kicking.fieldGoalAttempts', 'Field Goal Attempts'),
      B('kicking.longFieldGoalMade', 'Longest Field Goal'),
      B('kicking.fieldGoalsMade50', '50+ Yard Field Goals'),
      B('kicking.fieldGoalsMade40_49', '40–49 Yard Field Goals'),
      B('kicking.extraPointsMade', 'Extra Points Made'),
      B('kicking.extraPointPct', 'Extra Point %', { dec: 1, suffix: '%', min: 'fga' }),
    ],
    columns: [
      GP,
      'kicking.fieldGoalsMade',
      'kicking.fieldGoalAttempts',
      'kicking.fieldGoalPct',
      'kicking.longFieldGoalMade',
      'kicking.fieldGoalsMade1_19',
      'kicking.fieldGoalsMade20_29',
      'kicking.fieldGoalsMade30_39',
      'kicking.fieldGoalsMade40_49',
      'kicking.fieldGoalsMade50',
      'kicking.extraPointsMade',
      'kicking.extraPointAttempts',
      'kicking.extraPointPct',
    ],
  },
  {
    id: 'd',
    label: 'Defense',
    icon: '🛡️',
    blurb: 'Tacklers, sack artists and ball hawks.',
    // Defenders are too many to sort locally, so each board has its own sorted query.
    fetches: [
      { category: 'defense', sort: 'defensive.totalTackles:desc', limit: 50 },
      { category: 'defense', sort: 'defensive.sacks:desc', limit: 25 },
      { category: 'defense', sort: 'defensive.tacklesForLoss:desc', limit: 25 },
      { category: 'defense', sort: 'defensive.passesDefended:desc', limit: 25 },
      { category: 'defense', sort: 'defensiveInterceptions.interceptions:desc', limit: 25 },
    ],
    positions: null,
    primary: B('defensive.totalTackles', 'Total Tackles'),
    mini: [
      B('defensive.sacks', 'Sacks', { dec: 1 }),
      B('defensive.tacklesForLoss', 'TFL'),
      B('defensiveinterceptions.interceptions', 'INT'),
    ],
    boards: [
      B('defensive.totalTackles', 'Total Tackles'),
      B('defensive.sacks', 'Sacks', { dec: 1 }),
      B('defensive.tacklesForLoss', 'Tackles for Loss'),
      B('defensiveinterceptions.interceptions', 'Interceptions'),
      B('defensive.passesDefended', 'Passes Defended'),
      B('defensive.soloTackles', 'Solo Tackles'),
    ],
    columns: [
      GP,
      'defensive.soloTackles',
      'defensive.assistTackles',
      'defensive.totalTackles',
      'defensive.sacks',
      'defensive.sackYards',
      'defensive.tacklesForLoss',
      'defensive.passesDefended',
      'defensiveinterceptions.interceptions',
      'defensiveinterceptions.interceptionYards',
      'defensiveinterceptions.interceptionTouchdowns',
      'general.fumblesForced',
      'general.fumblesRecovered',
    ],
  },
]

export const sectionById = (id) => SECTIONS.find((s) => s.id === id)

// ---------- loading ----------

/** Fetches every section's data for a season in parallel. */
export async function loadAll({ season, seasonType }, fetchOpts) {
  const jobs = SECTIONS.flatMap((s) => s.fetches.map((f) => ({ s, f })))
  const results = await Promise.all(
    jobs.map(({ f }) => fetchLeaders({ season, seasonType, ...f }, fetchOpts).catch(() => null)),
  )
  const out = {}
  let resolvedSeason = null
  results.forEach((r, i) => {
    const { s, f } = jobs[i]
    out[s.id] ??= { defs: {}, lists: {}, players: new Map() }
    if (!r) return
    resolvedSeason ??= r.season
    Object.assign(out[s.id].defs, r.defs)
    const players = s.positions ? r.players.filter((p) => s.positions.includes(p.pos)) : r.players
    out[s.id].lists[f.sort.split(':')[0].toLowerCase()] = players
    for (const p of players) if (!out[s.id].players.has(p.id)) out[s.id].players.set(p.id, p)
  })
  for (const s of SECTIONS) out[s.id].players = [...out[s.id].players.values()]
  return { sections: out, season: resolvedSeason }
}

// ---------- boards, qualifiers, insights ----------

export function maxGames(players) {
  return players.reduce((m, p) => Math.max(m, gamesOf(p)), 0)
}

/** Top `n` for a board, using the best list available (a dedicated query or the whole section). */
export function rankBoard(data, board, positionFilter, n = 10) {
  const dedicated = data.lists[board.key.toLowerCase()]
  let players = (dedicated ?? data.players).filter((p) => !positionFilter || positionFilter === 'All' || p.pos === positionFilter)
  if (board.min) {
    const q = QUAL[board.min]
    const need = q.per * maxGames(data.players)
    players = players.filter((p) => (val(p, q.key) ?? 0) >= need)
  }
  return players
    .filter((p) => val(p, board.key) != null && val(p, board.key) > 0)
    .sort((a, b) => val(b, board.key) - val(a, board.key))
    .slice(0, n)
}

export const qualifierNote = (board) => (board.min ? `Qualified: ${QUAL[board.min].note}` : '')

const list = (a, n) => (a.length ? a.slice(0, n) : [])
const top = (data, key, o = {}) => rankBoard(data, { key, ...o }, null, 1)[0]

/** Plain-English facts the numbers support, per section. */
export function insights(sectionId, data) {
  const out = []
  const add = (icon, text) => text && out.push({ icon, text })
  const p = (x) => x.short ?? x.name
  const lead = (key, o) => top(data, key, o)

  if (sectionId === 'qb') {
    const y = list(rankBoard(data, { key: 'passing.passingYards' }, null, 2), 2)
    if (y[0]) add('📈', `${p(y[0])} is on pace for ${fmt(pace(y[0], 'passing.passingYards'))} passing yards over 17 games.`)
    if (y[1]) add('🥇', `${p(y[0])} leads ${p(y[1])} by ${fmt(val(y[0], 'passing.passingYards') - val(y[1], 'passing.passingYards'))} yards.`)
    const tdint = rankBoard(data, { key: 'passing.passingTouchdowns', min: 'att' }, null, 40)
      .map((q) => ({ q, ratio: (val(q, 'passing.passingTouchdowns') ?? 0) / Math.max(1, val(q, 'passing.interceptions') ?? 0) }))
      .sort((a, b) => b.ratio - a.ratio)[0]
    if (tdint) {
      const ints = val(tdint.q, 'passing.interceptions') ?? 0
      add('🎯', `${p(tdint.q)} has ${val(tdint.q, 'passing.passingTouchdowns')} touchdowns against ${ints} interception${ints === 1 ? '' : 's'}, the best ratio of any qualified passer.`)
    }
    const eff = lead('passing.yardsPerPassAttempt', { min: 'att' })
    if (eff) add('⚡', `${p(eff)} averages ${fmt(val(eff, 'passing.yardsPerPassAttempt'), 1)} yards per attempt, the most efficient passer.`)
    const legs = lead('rushing.rushingYards')
    if (legs) add('🏃', `${p(legs)} is the top rushing QB with ${fmt(val(legs, 'rushing.rushingYards'))} yards on the ground.`)
    const sacked = rankBoard(data, { key: 'passing.sacks' }, null, 1)[0]
    if (sacked) add('🧱', `${p(sacked)} has been sacked ${fmt(val(sacked, 'passing.sacks'))} times, the most in the league.`)
  }
  if (sectionId === 'rb') {
    const y = lead('rushing.rushingYards')
    if (y) add('📈', `${p(y)} is on pace for ${fmt(pace(y, 'rushing.rushingYards'))} rushing yards over 17 games.`)
    const ypc = lead('rushing.yardsPerRushAttempt', { min: 'car' })
    if (ypc) add('⚡', `${p(ypc)} averages ${fmt(val(ypc, 'rushing.yardsPerRushAttempt'), 1)} yards a carry, the most efficient qualified back.`)
    const big = lead('rushing.rushingBigPlays')
    if (big) add('💥', `${p(big)} leads backs with ${fmt(val(big, 'rushing.rushingBigPlays'))} runs of 20+ yards.`)
    const catch_ = lead('receiving.receivingYards')
    if (catch_) add('🧲', `${p(catch_)} is the top receiving back: ${fmt(val(catch_, 'receiving.receptions'))} catches for ${fmt(val(catch_, 'receiving.receivingYards'))} yards.`)
    const td = lead('rushing.rushingTouchdowns')
    if (td) add('🏈', `${p(td)} has ${fmt(val(td, 'rushing.rushingTouchdowns'))} rushing touchdowns, most among backs.`)
  }
  if (sectionId === 'wr') {
    const y = lead('receiving.receivingYards')
    if (y) add('📈', `${p(y)} is on pace for ${fmt(pace(y, 'receiving.receivingYards'))} receiving yards over 17 games.`)
    const t = lead('receiving.receivingTargets')
    if (t) {
      const rate = (val(t, 'receiving.receptions') / val(t, 'receiving.receivingTargets')) * 100
      add('🎯', `${p(t)} is the most targeted player (${fmt(val(t, 'receiving.receivingTargets'))}) and has caught ${fmt(rate, 0, '%')} of them.`)
    }
    const yac = lead('receiving.receivingYardsAfterCatch')
    if (yac) add('🏃', `${p(yac)} leads in yards after the catch with ${fmt(val(yac, 'receiving.receivingYardsAfterCatch'))}.`)
    const deep = lead('receiving.yardsPerReception', { min: 'rec' })
    if (deep) add('🚀', `${p(deep)} averages ${fmt(val(deep, 'receiving.yardsPerReception'), 1)} yards a catch, the biggest deep threat among qualifiers.`)
    const td = lead('receiving.receivingTouchdowns')
    if (td) add('🏈', `${p(td)} leads with ${fmt(val(td, 'receiving.receivingTouchdowns'))} receiving touchdowns.`)
  }
  if (sectionId === 'k') {
    const acc = lead('kicking.fieldGoalPct', { min: 'fga' })
    if (acc) add('🎯', `${p(acc)} is the most accurate qualified kicker at ${fmt(val(acc, 'kicking.fieldGoalPct'), 1, '%')} (${val(acc, 'kicking.fieldGoalsMade')} of ${val(acc, 'kicking.fieldGoalAttempts')}).`)
    const longest = lead('kicking.longFieldGoalMade')
    if (longest) add('🚀', `${p(longest)} has the longest field goal of the season: ${fmt(val(longest, 'kicking.longFieldGoalMade'))} yards.`)
    const fifty = lead('kicking.fieldGoalsMade50')
    if (fifty) add('💪', `${p(fifty)} leads with ${fmt(val(fifty, 'kicking.fieldGoalsMade50'))} field goals from 50+ yards.`)
    const pts = data.players
      .map((k) => ({ k, pts: (val(k, 'kicking.fieldGoalsMade') ?? 0) * 3 + (val(k, 'kicking.extraPointsMade') ?? 0) }))
      .sort((a, b) => b.pts - a.pts)[0]
    if (pts) add('🏅', `${p(pts.k)} has scored the most points by kicking: ${fmt(pts.pts)}.`)
  }
  if (sectionId === 'd') {
    const tk = lead('defensive.totalTackles')
    if (tk) add('🛡️', `${p(tk)} leads the league with ${fmt(val(tk, 'defensive.totalTackles'))} tackles, ${fmt(val(tk, 'defensive.totalTackles') / gamesOf(tk), 1)} per game.`)
    const sk = lead('defensive.sacks')
    if (sk) add('🌪️', `${p(sk)} is on pace for ${fmt(pace(sk, 'defensive.sacks'))} sacks over 17 games (${fmt(val(sk, 'defensive.sacks'), 1)} so far).`)
    const tfl = lead('defensive.tacklesForLoss')
    if (tfl) add('💥', `${p(tfl)} has ${fmt(val(tfl, 'defensive.tacklesForLoss'))} tackles for loss.`)
    const intc = lead('defensiveinterceptions.interceptions')
    if (intc) add('🦅', `${p(intc)} leads the league with ${fmt(val(intc, 'defensiveinterceptions.interceptions'))} interceptions.`)
  }
  return out
}

/** The headline stats on the overview page. */
export const HEADLINES = [
  { section: 'qb', board: 'passing.passingYards' },
  { section: 'qb', board: 'passing.passingTouchdowns' },
  { section: 'qb', board: 'passing.QBR' },
  { section: 'qb', board: 'passing.QBRating' },
  { section: 'rb', board: 'rushing.rushingYards' },
  { section: 'rb', board: 'rushing.rushingTouchdowns' },
  { section: 'wr', board: 'receiving.receivingYards' },
  { section: 'wr', board: 'receiving.receptions' },
  { section: 'wr', board: 'receiving.receivingTouchdowns' },
  { section: 'k', board: 'kicking.fieldGoalsMade' },
  { section: 'd', board: 'defensive.totalTackles' },
  { section: 'd', board: 'defensive.sacks' },
  { section: 'd', board: 'defensiveinterceptions.interceptions' },
]
