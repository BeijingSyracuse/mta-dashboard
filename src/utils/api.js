// MTA Socrata API endpoints
// Dataset: MTA Subway Hourly Ridership 2020-2024
const BASE = 'https://data.ny.gov/resource/wujg-7c2s.json'
// Dataset: MTA Subway Hourly Ridership Beginning 2025
const BASE_2025 = 'https://data.ny.gov/resource/5wq4-mkjj.json'

/**
 * Build a SoQL query URL for the Socrata API.
 * No API key needed for read-only public access (throttled at ~1000 req/hour).
 */
export function buildUrl(base, params) {
  const url = new URL(base)
  Object.entries(params).forEach(([k, v]) => url.searchParams.set(k, v))
  return url.toString()
}

/**
 * Fetch hourly ridership totals for a given date range, grouped by hour of day.
 * Returns [{hour: 0, ridership: 12345}, ...]
 */
export async function fetchHourlyProfile({ station = null, year = '2024', dayType = 'weekday' } = {}) {
  // day_of_week: 1=Sunday, 2=Monday ... 7=Saturday
  const isWeekend = dayType === 'weekend'
  const dowFilter = isWeekend
    ? "day_of_week='Sunday' OR day_of_week='Saturday'"
    : "day_of_week='Monday' OR day_of_week='Tuesday' OR day_of_week='Wednesday' OR day_of_week='Thursday' OR day_of_week='Friday'"

  const yearStart = `${year}-01-01T00:00:00`
  const yearEnd   = `${year}-12-31T23:59:59`

  let where = `transit_timestamp >= '${yearStart}' AND transit_timestamp <= '${yearEnd}' AND (${dowFilter})`
  if (station) where += ` AND station_complex = '${station}'`

  const query = {
    $select: `date_extract_hh(transit_timestamp) AS hour, SUM(ridership) AS total`,
    $where: where,
    $group: `date_extract_hh(transit_timestamp)`,
    $order: `hour ASC`,
    $limit: 24,
  }

  const res = await fetch(buildUrl(BASE, query))
  if (!res.ok) throw new Error(`API error ${res.status}`)
  const data = await res.json()
  return data.map(d => ({ hour: +d.hour, ridership: +d.total }))
}

/**
 * Fetch top N stations by total ridership for a given year.
 * Returns [{station, ridership}, ...]
 */
export async function fetchTopStations({ year = '2024', limit = 15 } = {}) {
  const yearStart = `${year}-01-01T00:00:00`
  const yearEnd   = `${year}-12-31T23:59:59`

  const query = {
    $select: `station_complex, SUM(ridership) AS total`,
    $where: `transit_timestamp >= '${yearStart}' AND transit_timestamp <= '${yearEnd}'`,
    $group: `station_complex`,
    $order: `total DESC`,
    $limit: limit,
  }

  const res = await fetch(buildUrl(BASE, query))
  if (!res.ok) throw new Error(`API error ${res.status}`)
  const data = await res.json()
  return data.map(d => ({ station: d.station_complex, ridership: +d.total }))
}

/**
 * Fetch monthly totals for a given year (weekday vs weekend split).
 * Returns [{month: 1, weekday: N, weekend: N}, ...]
 */
export async function fetchMonthlyTrend({ year = '2024' } = {}) {
  const yearStart = `${year}-01-01T00:00:00`
  const yearEnd   = `${year}-12-31T23:59:59`

  const weekdayFilter = "day_of_week='Monday' OR day_of_week='Tuesday' OR day_of_week='Wednesday' OR day_of_week='Thursday' OR day_of_week='Friday'"
  const weekendFilter = "day_of_week='Sunday' OR day_of_week='Saturday'"

  const [wdRes, weRes] = await Promise.all([
    fetch(buildUrl(BASE, {
      $select: `date_extract_m(transit_timestamp) AS month, SUM(ridership) AS total`,
      $where: `transit_timestamp >= '${yearStart}' AND transit_timestamp <= '${yearEnd}' AND (${weekdayFilter})`,
      $group: `date_extract_m(transit_timestamp)`,
      $order: `month ASC`,
      $limit: 12,
    })),
    fetch(buildUrl(BASE, {
      $select: `date_extract_m(transit_timestamp) AS month, SUM(ridership) AS total`,
      $where: `transit_timestamp >= '${yearStart}' AND transit_timestamp <= '${yearEnd}' AND (${weekendFilter})`,
      $group: `date_extract_m(transit_timestamp)`,
      $order: `month ASC`,
      $limit: 12,
    }))
  ])

  const [wd, we] = await Promise.all([wdRes.json(), weRes.json()])
  const months = Array.from({ length: 12 }, (_, i) => ({ month: i + 1, weekday: 0, weekend: 0 }))
  wd.forEach(d => { months[+d.month - 1].weekday = +d.total })
  we.forEach(d => { months[+d.month - 1].weekend = +d.total })
  return months
}

/**
 * Fetch fare type breakdown (OMNY vs MetroCard) for a given year.
 */
export async function fetchFareBreakdown({ year = '2024' } = {}) {
  const yearStart = `${year}-01-01T00:00:00`
  const yearEnd   = `${year}-12-31T23:59:59`

  const query = {
    $select: `fare_class_category, SUM(ridership) AS total`,
    $where: `transit_timestamp >= '${yearStart}' AND transit_timestamp <= '${yearEnd}'`,
    $group: `fare_class_category`,
    $order: `total DESC`,
    $limit: 20,
  }

  const res = await fetch(buildUrl(BASE, query))
  if (!res.ok) throw new Error(`API error ${res.status}`)
  const data = await res.json()
  return data.map(d => ({ type: d.fare_class_category, ridership: +d.total }))
}
