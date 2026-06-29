export function Skeleton({ height = 200 }) {
  return (
    <div style={{
      height,
      borderRadius: 8,
      background: 'var(--skeleton)',
      animation: 'pulse 1.5s ease-in-out infinite',
      width: '100%'
    }} />
  )
}

export function ErrorMsg({ msg }) {
  return (
    <div style={{
      padding: '1rem',
      borderRadius: 8,
      border: '1px solid var(--accent)',
      color: 'var(--accent)',
      fontFamily: 'DM Mono, monospace',
      fontSize: 13
    }}>
      API error: {msg}
    </div>
  )
}

export function StatCard({ label, value, sub, accent }) {
  return (
    <div style={{
      background: 'var(--card)',
      border: '1px solid var(--border)',
      borderRadius: 12,
      padding: '1.1rem 1.25rem',
      borderTop: accent ? `3px solid ${accent}` : undefined,
    }}>
      <div style={{ fontSize: 11, letterSpacing: '0.08em', textTransform: 'uppercase', color: 'var(--muted)', fontFamily: 'DM Mono, monospace', marginBottom: 8 }}>{label}</div>
      <div style={{ fontSize: 26, fontWeight: 700, color: 'var(--fg)', fontFamily: 'Syne, sans-serif', lineHeight: 1 }}>{value}</div>
      {sub && <div style={{ fontSize: 12, color: 'var(--muted)', fontFamily: 'DM Mono, monospace', marginTop: 6 }}>{sub}</div>}
    </div>
  )
}
