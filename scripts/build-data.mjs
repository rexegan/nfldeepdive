// Builds public/data/nfl.json: every NFL draft pick and major award winner since
// 2000, grouped by NFL team id, plus the full Hall of Fame roll. Runs in CI before the Vite build; on failure it
// writes what it has so the site still deploys.
import { mkdir, writeFile } from 'node:fs/promises'

const FIRST = 2000
const last = new Date().getFullYear()
const DRAFT = 'https://site.api.espn.com/apis/site/v2/sports/football/nfl/draft'
const CORE = 'https://sports.core.api.espn.com/v2/sports/football/leagues/nfl'
// ESPN award ids, with the short label the site shows.
const AWARDS = { 477: 'MVP', 478: 'Offensive Player of the Year', 479: 'Defensive Player of the Year', 482: 'Coach of the Year', 317: 'Super Bowl MVP' }

const draft = {}
const awards = {}
const json = async (url) => {
  const res = await fetch(url.replace(/^http:/, 'https:'))
  if (!res.ok) throw new Error(`${res.status} ${url}`)
  return res.json()
}
const idOf = (ref) => ref?.match(/\/(?:teams|athletes|coaches)\/(\d+)/)?.[1]

let drafts = 0
let awardYears = 0

for (let year = last; year >= FIRST; year--) {
  try {
    const raw = await json(`${DRAFT}?season=${year}`)
    if (raw.picks?.length && Number(raw.year) === year) {
      const positions = Object.fromEntries((raw.positions ?? []).map((p) => [p.id, p.abbreviation]))
      for (const p of raw.picks) {
        const a = p.athlete
        if (!a || p.status !== 'SELECTION_MADE') continue
        ;(draft[p.teamId] ??= []).push([year, p.round, p.overall, a.displayName, positions[a.position?.id] ?? '', a.team?.location ?? a.team?.shortDisplayName ?? ''])
      }
      drafts++
    }
  } catch (err) {
    console.warn(`draft ${year}: ${err.message}`)
  }

  try {
    let got = false
    for (const [id, label] of Object.entries(AWARDS)) {
      const award = await json(`${CORE}/seasons/${year}/awards/${id}`).catch(() => null)
      for (const w of award?.winners ?? []) {
        const teamId = idOf(w.team?.$ref)
        const who = w.athlete?.$ref ?? w.coach?.$ref
        if (!teamId || !who) continue
        const person = await json(who).catch(() => null)
        const name = person?.displayName ?? person?.fullName
        if (!name) continue
        ;(awards[teamId] ??= []).push([year, label, name])
        got = true
      }
    }
    if (got) awardYears++
  } catch (err) {
    console.warn(`awards ${year}: ${err.message}`)
  }
}

// Pro Football Hall of Fame: ESPN has no feed, so parse Wikipedia's inductee table.
const HOF_URL =
  'https://en.wikipedia.org/w/api.php?action=parse&page=List_of_Pro_Football_Hall_of_Fame_inductees&prop=wikitext&format=json&formatversion=2'
// Every name a current franchise has played under, keyed by ESPN abbreviation.
const FRANCHISES = {
  ARI: /(Arizona|Phoenix|St\. Louis|Chicago) Cardinals/, ATL: /Atlanta Falcons/, BAL: /Baltimore Ravens/,
  BUF: /Buffalo Bills/, CAR: /Carolina Panthers/, CHI: /Chicago Bears|Chicago Staleys|Decatur Staleys/,
  CIN: /Cincinnati Bengals/, CLE: /Cleveland Browns/, DAL: /Dallas Cowboys/, DEN: /Denver Broncos/,
  DET: /Detroit Lions|Portsmouth Spartans/, GB: /Green Bay Packers/, HOU: /Houston Texans/,
  IND: /(Indianapolis|Baltimore) Colts/, JAX: /Jacksonville Jaguars/, KC: /Kansas City Chiefs/,
  LV: /(Oakland|Los Angeles|Las Vegas) Raiders/, LAC: /(San Diego|Los Angeles) Chargers/,
  LAR: /(Los Angeles|St\. Louis|Cleveland) Rams/, MIA: /Miami Dolphins/, MIN: /Minnesota Vikings/,
  NE: /(New England|Boston) Patriots/, NO: /New Orleans Saints/, NYG: /New York Giants/,
  NYJ: /New York (Jets|Titans)/, PHI: /Philadelphia Eagles/, PIT: /Pittsburgh (Steelers|Pirates)/,
  SF: /San Francisco 49ers/, SEA: /Seattle Seahawks/, TB: /Tampa Bay Buccaneers/,
  TEN: /Tennessee (Titans|Oilers)|Houston Oilers/,
  WSH: /Washington (Redskins|Commanders|Football Team)|Boston (Redskins|Braves)/,
}

async function hallOfFame() {
  const res = await fetch(HOF_URL, { headers: { 'User-Agent': 'nfldeepdive-build/1.0' } })
  if (!res.ok) throw new Error(`${res.status} Hall of Fame`)
  const text = (await res.json()).parse.wikitext
  const table = text.slice(text.indexOf('== Inductees =='), text.indexOf('== Inductees who have played'))
  // One chunk per inductee: from their {{sortname}} to the next one.
  return table
    .split('{{sortname|')
    .slice(1)
    .map((chunk) => {
      const [first, last] = chunk.slice(0, chunk.indexOf('}}')).split('|')
      const rest = chunk
        .slice(chunk.indexOf('}}') + 2)
        .replace(/<ref[^>]*\/>|<ref[\s\S]*?<\/ref>/g, '')
        // Keep only each link's label.
        .replace(/\[\[(?:[^\]|]*\|)?([^\]]*)\]\]/g, '$1')
      const year = Number(rest.match(/\|\s*((?:19|20)\d\d)\s*\|\|/)?.[1])
      const position =
        rest.match(/data-sort-value\s*=\s*"[^"]*"\s*\|\s*([A-Za-z][A-Za-z /,-]*)/)?.[1].trim() ||
        // Some rows have a plain position cell right after the class year.
        rest.match(/(?:19|20)\d\d\s*\|\|\s*(?:rowspan\s*=\s*"?\d+"?\s*\|)?\s*([A-Z][A-Za-z /,-]*)/)?.[1].trim() ||
        ''
      const teams = Object.keys(FRANCHISES).filter((abbr) => FRANCHISES[abbr].test(rest))
      return [year, `${first.trim()} ${(last ?? '').trim()}`.trim(), position, teams]
    })
    .filter(([year]) => year)
    .sort((a, b) => a[0] - b[0] || a[1].localeCompare(b[1]))
}

let hof = []
try {
  hof = await hallOfFame()
} catch (err) {
  console.warn(`hall of fame: ${err.message}`)
}

await mkdir('public/data', { recursive: true })
await writeFile('public/data/nfl.json', JSON.stringify({ built: new Date().toISOString(), draft, awards, hof }))
console.log(`nfl.json: ${drafts} drafts, ${awardYears} award seasons, ${Object.keys(draft).length} teams, ${hof.length} Hall of Famers`)
