import { useEffect, useState } from 'react'
import { shuffle } from '../utils/bingo'

const LC = ['#f59e0b','#10b981','#6366f1','#ef4444','#ec4899']
const NUM_COLORS = [
  '#f59e0b','#f97316','#ef4444','#ec4899','#a855f7',
  '#8b5cf6','#6366f1','#3b82f6','#06b6d4','#10b981',
  '#84cc16','#eab308','#f59e0b','#f97316','#ef4444',
  '#ec4899','#a855f7','#8b5cf6','#6366f1','#3b82f6',
  '#06b6d4','#10b981','#84cc16','#eab308','#f59e0b',
]
const BG_MAP = {
  '#f59e0b':'#FEF3C7','#f97316':'#FFF7ED','#ef4444':'#FEE2E2',
  '#ec4899':'#FCE7F3','#a855f7':'#F3E8FF','#8b5cf6':'#EDE9FE',
  '#6366f1':'#E0E7FF','#3b82f6':'#DBEAFE','#06b6d4':'#CFFAFE',
  '#10b981':'#D1FAE5','#84cc16':'#ECFCCB','#eab308':'#FEF9C3',
}
function numBg(n) { return BG_MAP[NUM_COLORS[n - 1]] ?? '#F3F4F6' }

export default function GridSetup({ me, members, playerGrids, onGridSubmit }) {
  const [grid, setGrid]           = useState(Array(25).fill(null))
  const [selected, setSelected]   = useState(null)
  const [timeLeft, setTimeLeft]   = useState(120)
  const [submitted, setSubmitted] = useState(false)

  const placed      = new Set(grid.filter(Boolean))
  const pool        = Array.from({ length: 25 }, (_, i) => i + 1).filter(n => !placed.has(n))
  const complete    = placed.size === 25
  const othersReady = Object.keys(playerGrids).filter(id => id !== me.id).length

  useEffect(() => {
    if (submitted) return
    const t = setInterval(() => setTimeLeft(p => {
      if (p <= 1) { clearInterval(t); autoSubmit(); return 0 }
      return p - 1
    }), 1000)
    return () => clearInterval(t)
  }, [submitted])

  function autoSubmit() {
    setGrid(prev => {
      const rem = shuffle(Array.from({ length: 25 }, (_, i) => i + 1).filter(n => !new Set(prev.filter(Boolean)).has(n)))
      const g = [...prev]; let r = 0
      for (let i = 0; i < 25; i++) if (g[i] == null) g[i] = rem[r++]
      setSubmitted(true); onGridSubmit(g); return g
    })
  }

  function autoFill() {
    const rem = shuffle(pool); const g = [...grid]; let r = 0
    for (let i = 0; i < 25; i++) if (g[i] == null) g[i] = rem[r++]
    setGrid(g)
  }

  function cellClick(i) {
    if (submitted) return
    if (grid[i] !== null) { const g = [...grid]; g[i] = null; setGrid(g); setSelected(null) }
    else if (selected !== null) { const g = [...grid]; g[i] = selected; setGrid(g); setSelected(null) }
  }

  function submit() {
    if (!complete || submitted) return
    setSubmitted(true); onGridSubmit(grid)
  }

  const pct    = (timeLeft / 120) * 100
  const urgent = timeLeft <= 30
  const mm     = String(Math.floor(timeLeft / 60)).padStart(2, '0')
  const ss     = String(timeLeft % 60).padStart(2, '0')

  const card = { background: '#fffffb', border: '1px solid #dce2d4', borderRadius: 22 }

  return (
    <div style={{ minHeight: '100svh', background: '#f7f8f2', padding: '32px 20px' }}>
      <div style={{ width: '88%', maxWidth: 1100, marginLeft: 'auto', marginRight: 'auto' }}>

        {/* Header card */}
        <div style={{ ...card, marginBottom: 20, overflow: 'hidden' }}>
          <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: 16, flexWrap: 'wrap', padding: '20px 28px' }}>
            <div>
              <h1 style={{ fontSize: 20, fontWeight: 800, color: '#243e34', marginBottom: 4 }}>Set Up Your Grid</h1>
              <p style={{ fontSize: 14, color: '#66705e', fontWeight: 600 }}>
                Place all 25 numbers · {othersReady}/{members.length - 1} others ready
              </p>
            </div>
            <div style={{ textAlign: 'center' }}>
              <div style={{ fontSize: 32, fontWeight: 800, fontFamily: 'monospace', color: urgent ? '#ef4444' : '#2c6247' }}>
                {mm}:{ss}
              </div>
              <p style={{ fontSize: 12, fontWeight: 600, color: '#8a9280', marginTop: 2 }}>time left</p>
            </div>
          </div>
          {/* Timer bar */}
          <div style={{ padding: '0 28px 20px' }}>
            <div style={{ height: 10, borderRadius: 999, overflow: 'hidden', background: '#e7eade' }}>
              <div style={{
                height: '100%', borderRadius: 999,
                width: `${pct}%`, transition: 'width 1s linear',
                background: urgent ? 'linear-gradient(90deg,#ef4444,#f97316)' : 'linear-gradient(90deg,#2c6247,#10b981)',
              }} />
            </div>
          </div>
        </div>

        {/* Main two-panel */}
        <div className="setup-grid">

          {/* Grid card */}
          <div style={{ ...card, padding: 28, display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16, flex: 1 }}>

            {/* B I N G O headers */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 56px)', gap: 6 }}>
              {['B','I','N','G','O'].map((l, i) => (
                <div key={l} style={{ width: 56, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center', fontWeight: 800, fontSize: 18, color: LC[i], fontFamily: "'Baloo 2', system-ui" }}>
                  {l}
                </div>
              ))}
            </div>

            {/* 5×5 grid */}
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 56px)', gap: 6 }}>
              {grid.map((num, i) => {
                const empty    = num === null
                const canPlace = !submitted && empty && selected !== null
                const color    = num ? NUM_COLORS[num - 1] : null
                const bg       = num ? numBg(num) : null
                return (
                  <button key={i} onClick={() => cellClick(i)}
                    disabled={submitted || (empty && selected === null)}
                    style={{
                      width: 56, height: 56, borderRadius: 12,
                      fontWeight: 800, fontSize: 14, fontFamily: 'inherit',
                      transition: 'all 0.15s',
                      ...(empty ? {
                        background: canPlace ? '#e8f4e8' : '#f7f8f2',
                        border: `2px ${canPlace ? 'dashed' : 'solid'} ${canPlace ? '#2c6247' : '#dce2d4'}`,
                        color: canPlace ? '#2c6247' : '#c8d0be',
                      } : {
                        background: bg,
                        border: `2px solid ${color}`,
                        color,
                        boxShadow: `2px 2px 0 ${color}`,
                      }),
                    }}>
                    {num ?? (canPlace ? '+' : '')}
                  </button>
                )
              })}
            </div>

            {/* Status text */}
            <p style={{ fontSize: 14, fontWeight: 600, color: '#8a9280', textAlign: 'center' }}>
              {submitted
                ? '✓ Submitted! Waiting for others…'
                : selected
                ? `Placing ${selected} — click any empty cell`
                : 'Pick a number from the pool, then click a cell'}
            </p>

            {/* Submit button */}
            <button onClick={submit} disabled={!complete || submitted}
              style={{
                padding: '13px 32px', borderRadius: 12, border: 'none',
                fontWeight: 700, fontSize: 15, fontFamily: 'inherit',
                background: complete && !submitted ? '#2c6247' : '#dce2d4',
                color: complete && !submitted ? '#fff' : '#8a9280',
                maxWidth: 260, width: '100%',
                opacity: submitted ? 0.6 : 1,
              }}
              onMouseEnter={e => { if (complete && !submitted) e.currentTarget.style.background = '#214e37' }}
              onMouseLeave={e => { if (complete && !submitted) e.currentTarget.style.background = '#2c6247' }}>
              {submitted ? '✓ Waiting for others…' : complete ? 'Submit Grid →' : `${25 - placed.size} more to place`}
            </button>
          </div>

          {/* Number pool card */}
          <div className="pool-panel" style={{ ...card, padding: 24, width: '100%', display: 'flex', flexDirection: 'column' }}>

            {/* Pool header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16, flexShrink: 0 }}>
              <span style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: '#66705e' }}>Pool</span>
              <span style={{ fontSize: 13, fontWeight: 600, color: '#8a9280' }}>{pool.length} left</span>
            </div>

            {/* Number buttons */}
            <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6, flex: 1, alignContent: 'flex-start', marginBottom: 16 }}>
              {pool.map(n => {
                const color = NUM_COLORS[n - 1]
                const bg    = numBg(n)
                return (
                  <button key={n} onClick={() => setSelected(selected === n ? null : n)}
                    disabled={submitted}
                    style={{
                      width: 40, height: 40, borderRadius: 10,
                      fontWeight: 800, fontSize: 13, fontFamily: 'inherit',
                      transition: 'all 0.15s',
                      ...(selected === n ? {
                        background: '#facc15', border: '2.5px solid #243e34',
                        boxShadow: '2px 2px 0 #243e34', color: '#243e34',
                        transform: 'scale(1.1)',
                      } : {
                        background: bg, border: `2px solid ${color}`, color,
                      }),
                    }}>
                    {n}
                  </button>
                )
              })}
            </div>

            {/* Action buttons */}
            <div style={{ display: 'flex', flexDirection: 'column', gap: 10, flexShrink: 0 }}>
              <button onClick={autoFill} disabled={submitted || pool.length === 0}
                style={{
                  padding: '11px 16px', borderRadius: 10, border: 'none',
                  background: '#2c6247', color: '#fff',
                  fontWeight: 700, fontSize: 14, fontFamily: 'inherit',
                  opacity: submitted || pool.length === 0 ? 0.4 : 1,
                }}
                onMouseEnter={e => { if (!submitted && pool.length > 0) e.currentTarget.style.background = '#214e37' }}
                onMouseLeave={e => { if (!submitted && pool.length > 0) e.currentTarget.style.background = '#2c6247' }}>
                Auto-fill
              </button>
              <button onClick={() => { setGrid(Array(25).fill(null)); setSelected(null) }}
                disabled={submitted}
                style={{
                  padding: '11px 16px', borderRadius: 10,
                  border: '1px solid #dce2d4', background: '#fffffb', color: '#66705e',
                  fontWeight: 700, fontSize: 14, fontFamily: 'inherit',
                  opacity: submitted ? 0.4 : 1,
                }}
                onMouseEnter={e => { if (!submitted) e.currentTarget.style.background = '#f0f2e9' }}
                onMouseLeave={e => { if (!submitted) e.currentTarget.style.background = '#fffffb' }}>
                Clear
              </button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
