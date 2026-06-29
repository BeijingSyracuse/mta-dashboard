import { useState } from 'react'
import { useData } from './hooks/useData'
import { fetchHourlyProfile, fetchTopStations, fetchMonthlyTrend, fetchFareBreakdown } from './utils/api'
import { LineChart, BarChart, DonutChart } from './components/Charts'
import { Skeleton, ErrorMsg, StatCard } from './components/UI'

const MONTHS_SHORT = ['Jan','Feb','Mar','Apr','May','Jun','Jul','Aug','Sep','Oct','Nov','Dec']
const FARE_COLORS = ['#378ADD','#1D9E75','#D85A30','#7F77DD','#BA7517','#D4537E','#888780']
const YEARS = ['2022', '2023', '2024']

export default function App() {
  const [year, setYear] = useState('2024')
  const [dayType, setDayType] = useState('weekday')
  const [activeTab, setActiveTab] = useState('hourly')

  const hourly = useData(() => fetchHourlyProfile({ year, dayType }), [year, dayType])
  const stations = useData(() => fetchTopStations({ year, limit: 15 }), [year])
  const monthly = useData(() => fetchMonthlyTrend({ year }), [year])
  const fare = useData(() => fetchFareBreakdown({ year }), [year])

  const totalRidership = stations.data ? stations.data.reduce((s, d) => s + d.ridership, 0) : null

  return (
    <div style={{ minHeight: '100vh', background: 'var(--bg)', color: 'var(--fg)', fontFamily: 'DM Mono, monospace' }}>

      {/* Header */}
      <header style={{ borderBottom: '1px solid var(--border)', padding: '1.5rem 2rem', display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 12 }}>
        <div>
          <div style={{ fontFamily: 'Syne, sans-serif', fontSize: 22, fontWeight: 800, letterSpacing: '-0.02em', color: 'var(--fg)' }}>
            <span style={{ color: 'var(--accent)' }}>NYC</span> Subway Ridership
          </div>
          <div style={{ fontSize: 11, color: 'var(--muted)', marginTop: 2, letterSpacing: '0.06em' }}>
            MTA OPEN DATA · SOCRATA API · LIVE
          </div>
        </div>
        <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
          <span style={{ fontSize: 11, color: 'var(--muted)', marginRight: 4 }}>YEAR</span>
          {YEARS.map(y => (
            <button key={y} onClick={() => setYear(y)} style={{
              fontFamily: 'DM Mono, monospace', fontSize: 13, padding: '5px 14px',
              border: `1px solid ${year === y ? 'var(--accent)' : 'var(--border)'}`,
              borderRadius: 6, cursor: 'pointer',
              background: year === y ? 'var(--accent)' : 'transparent',
              color: year === y ? '#fff' : 'var(--muted)',
            }}>{y}</button>
          ))}
        </div>
      </header>

      <main style={{ maxWidth: 1200, margin: '0 auto', padding: '2rem' }}>

        {/* Stat cards */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: 12, marginBottom: '2rem' }}>
          <StatCard
            label="Top 15 stations total"
            value={totalRidership ? (totalRidership / 1e6).toFixed(0) + 'M' : '—'}
            sub={`rides in ${year}`}
            accent="#378ADD"
          />
          <StatCard
            label="Busiest station"
            value={stations.data ? stations.data[0]?.station.split(' (')[0].split('/').slice(0,2).join('/') : '—'}
            sub={stations.data ? (stations.data[0]?.ridership / 1e6).toFixed(1) + 'M rides' : ''}
            accent="#1D9E75"
          />
          <StatCard
            label="Peak hour (weekday)"
            value={hourly.data && dayType === 'weekday' ? (() => {
              const peak = hourly.data.reduce((a, b) => b.ridership > a.ridership ? b : a, hourly.data[0])
              return peak ? `${peak.hour}:00` : '—'
            })() : '—'}
            sub="highest volume"
            accent="#D85A30"
          />
          <StatCard
            label="Fare types tracked"
            value={fare.data ? fare.data.length : '—'}
            sub="OMNY + MetroCard"
            accent="#7F77DD"
          />
        </div>

        {/* Tab nav */}
        <div style={{ display: 'flex', gap: 6, marginBottom: '1.5rem', borderBottom: '1px solid var(--border)', paddingBottom: '1rem' }}>
          {[
            { id: 'hourly', label: 'Hourly profile' },
            { id: 'stations', label: 'Top stations' },
            { id: 'monthly', label: 'Monthly trend' },
            { id: 'fare', label: 'Fare types' },
          ].map(t => (
            <button key={t.id} onClick={() => setActiveTab(t.id)} style={{
              fontFamily: 'DM Mono, monospace', fontSize: 12, padding: '6px 16px',
              border: `1px solid ${activeTab === t.id ? 'var(--accent)' : 'var(--border)'}`,
              borderRadius: 6, cursor: 'pointer', letterSpacing: '0.04em',
              background: activeTab === t.id ? 'var(--accent)' : 'transparent',
              color: activeTab === t.id ? '#fff' : 'var(--muted)',
            }}>{t.label.toUpperCase()}</button>
          ))}
        </div>

        {/* Hourly profile */}
        {activeTab === 'hourly' && (
          <section>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, margin: 0 }}>Ridership by hour of day</h2>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--muted)' }}>Total entries per hour, {year}</p>
              </div>
              <div style={{ display: 'flex', gap: 6 }}>
                {['weekday','weekend'].map(d => (
                  <button key={d} onClick={() => setDayType(d)} style={{
                    fontFamily: 'DM Mono, monospace', fontSize: 11, padding: '4px 12px',
                    border: `1px solid ${dayType === d ? 'var(--fg)' : 'var(--border)'}`,
                    borderRadius: 4, cursor: 'pointer',
                    background: dayType === d ? 'var(--fg)' : 'transparent',
                    color: dayType === d ? 'var(--bg)' : 'var(--muted)',
                  }}>{d}</button>
                ))}
              </div>
            </div>
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
              {hourly.loading ? <Skeleton height={260} /> :
               hourly.error ? <ErrorMsg msg={hourly.error} /> :
               <LineChart
                 data={hourly.data}
                 keys={['ridership']}
                 colors={dayType === 'weekday' ? ['#378ADD'] : ['#1D9E75']}
                 xKey="hour"
                 xFormat={h => `${h}:00`}
                 yFormat={d => (d / 1e6).toFixed(1) + 'M'}
                 height={260}
               />
              }
            </div>
            <p style={{ fontSize: 11, color: 'var(--muted)', marginTop: 8 }}>
              Source: MTA Subway Hourly Ridership dataset · data.ny.gov/resource/wujg-7c2s.json
            </p>
          </section>
        )}

        {/* Top stations */}
        {activeTab === 'stations' && (
          <section>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, margin: '0 0 4px' }}>Top 15 stations by ridership</h2>
            <p style={{ margin: '0 0 1rem', fontSize: 12, color: 'var(--muted)' }}>Total entries, {year}</p>
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
              {stations.loading ? <Skeleton height={480} /> :
               stations.error ? <ErrorMsg msg={stations.error} /> :
               <BarChart
                 data={stations.data?.map(d => ({ ...d, station: d.station.split(' (')[0] }))}
                 xKey="station"
                 yKey="ridership"
                 height={480}
                 horizontal
               />
              }
            </div>
          </section>
        )}

        {/* Monthly trend */}
        {activeTab === 'monthly' && (
          <section>
            <div style={{ display: 'flex', gap: 16, alignItems: 'center', marginBottom: '1rem' }}>
              <div>
                <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, margin: 0 }}>Monthly ridership</h2>
                <p style={{ margin: '4px 0 0', fontSize: 12, color: 'var(--muted)' }}>Weekday vs weekend split, {year}</p>
              </div>
              <div style={{ display: 'flex', gap: 12, marginLeft: 'auto', fontSize: 12 }}>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 12, height: 3, background: '#378ADD', display: 'inline-block', borderRadius: 2 }} />
                  Weekday
                </span>
                <span style={{ display: 'flex', alignItems: 'center', gap: 6 }}>
                  <span style={{ width: 12, height: 3, background: '#1D9E75', display: 'inline-block', borderRadius: 2 }} />
                  Weekend
                </span>
              </div>
            </div>
            <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
              {monthly.loading ? <Skeleton height={260} /> :
               monthly.error ? <ErrorMsg msg={monthly.error} /> :
               <LineChart
                 data={monthly.data?.map((d, i) => ({ ...d, monthLabel: MONTHS_SHORT[i] }))}
                 keys={['weekday', 'weekend']}
                 colors={['#378ADD', '#1D9E75']}
                 xKey="monthLabel"
                 yFormat={d => (d / 1e6).toFixed(0) + 'M'}
                 height={260}
               />
              }
            </div>
          </section>
        )}

        {/* Fare breakdown */}
        {activeTab === 'fare' && (
          <section>
            <h2 style={{ fontFamily: 'Syne, sans-serif', fontSize: 18, fontWeight: 700, margin: '0 0 4px' }}>Fare type breakdown</h2>
            <p style={{ margin: '0 0 1rem', fontSize: 12, color: 'var(--muted)' }}>OMNY vs MetroCard categories, {year}</p>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1.5rem' }}>
              <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
                {fare.loading ? <Skeleton height={200} /> :
                 fare.error ? <ErrorMsg msg={fare.error} /> :
                 <DonutChart data={fare.data?.slice(0,6)} nameKey="type" valueKey="ridership" colors={FARE_COLORS} size={200} />
                }
              </div>
              <div style={{ background: 'var(--card)', border: '1px solid var(--border)', borderRadius: 12, padding: '1.5rem' }}>
                {fare.loading ? <Skeleton height={200} /> :
                 fare.error ? <ErrorMsg msg={fare.error} /> :
                 fare.data?.slice(0, 6).map((d, i) => {
                   const total = fare.data.reduce((s, x) => s + x.ridership, 0)
                   const pct = ((d.ridership / total) * 100).toFixed(1)
                   return (
                     <div key={d.type} style={{ display: 'flex', alignItems: 'center', gap: 10, marginBottom: 12 }}>
                       <span style={{ width: 10, height: 10, borderRadius: 2, background: FARE_COLORS[i], flexShrink: 0 }} />
                       <span style={{ fontSize: 12, color: 'var(--fg)', flex: 1, whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{d.type}</span>
                       <span style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'DM Mono, monospace' }}>{pct}%</span>
                     </div>
                   )
                 })
                }
              </div>
            </div>
          </section>
        )}
      </main>
    </div>
  )
}
