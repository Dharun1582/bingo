const MEDALS   = ['🥇','🥈','🥉']
const RANK_BG  = ['#FEF9C3','#F1F5F9','#FEF3C7']
const RANK_COL = ['#F59E0B','#94A3B8','#B45309']

export default function Scoreboard({ rankings, members, onPlayAgain }) {
  const unranked = members.filter(m => !rankings.find(r => r.id === m.id))

  return (
    <div style={{ minHeight: '100svh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24, background: '#f7f8f2' }}>
      <div className="anim-fade-up" style={{ width: '100%', maxWidth: 420 }}>

        {/* Header */}
        <div style={{ textAlign: 'center', marginBottom: 32 }}>
          <div style={{ fontSize: 56, marginBottom: 12 }}>🎉</div>
          <h1 style={{ fontSize: 32, fontWeight: 800, color: '#243e34', fontFamily: "'Baloo 2', system-ui", marginBottom: 6 }}>
            Game Over!
          </h1>
          <p style={{ fontSize: 14, fontWeight: 600, color: '#8a9280' }}>Final standings</p>
        </div>

        {/* Rankings */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 12, marginBottom: 24 }}>
          {rankings.map((p, i) => (
            <div key={p.id}
              style={{
                display: 'flex', alignItems: 'center', gap: 16,
                padding: '16px 20px', borderRadius: 16,
                background: RANK_BG[i] ?? '#f7f8f2',
                border: `1.5px solid ${RANK_COL[i] ?? '#dce2d4'}`,
                transform: i === 0 ? 'scale(1.03)' : 'scale(1)',
                transition: 'transform 0.2s',
              }}>
              <span style={{ fontSize: 32, flexShrink: 0 }}>{MEDALS[i] ?? `#${p.rank}`}</span>
              <div>
                <div style={{ fontWeight: 800, fontSize: 18, color: '#243e34', marginBottom: 2 }}>{p.username}</div>
                <div style={{ fontWeight: 600, fontSize: 13, color: '#8a9280' }}>Rank #{p.rank}</div>
              </div>
            </div>
          ))}

          {unranked.map(p => (
            <div key={p.id}
              style={{
                display: 'flex', alignItems: 'center', gap: 16,
                padding: '14px 20px', borderRadius: 16, opacity: 0.5,
                background: '#f7f8f2', border: '1.5px dashed #dce2d4',
              }}>
              <span style={{ fontSize: 28, flexShrink: 0 }}>💀</span>
              <div>
                <div style={{ fontWeight: 700, fontSize: 15, color: '#243e34' }}>{p.username}</div>
                <div style={{ fontWeight: 600, fontSize: 12, color: '#8a9280' }}>Disconnected</div>
              </div>
            </div>
          ))}
        </div>

        {/* Play Again */}
        <button onClick={onPlayAgain}
          style={{
            width: '100%', padding: '15px 24px', borderRadius: 12, border: 'none',
            background: '#2c6247', color: '#fff',
            fontSize: 16, fontWeight: 700, fontFamily: 'inherit',
          }}
          onMouseEnter={e => e.currentTarget.style.background = '#214e37'}
          onMouseLeave={e => e.currentTarget.style.background = '#2c6247'}>
          Play Again 🎮
        </button>

      </div>
    </div>
  )
}
