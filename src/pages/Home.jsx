import { useState } from 'react'
import { useNavigate } from 'react-router-dom'
import { generateRoomCode } from '../utils/roomCode'

const LC   = ['#f59e0b','#10b981','#6366f1','#ef4444','#ec4899']
const LBG  = ['#FEF3C7','#D1FAE5','#E0E7FF','#FEE2E2','#FCE7F3']
const ROTS = [-5, 3, -4, 5, -3]

export default function Home() {
  const navigate = useNavigate()
  const params = new URLSearchParams(window.location.search)

  const [step, setStep]         = useState(1)
  const [username, setUsername] = useState(localStorage.getItem('bingo_username') ?? '')
  const [joinCode, setJoinCode] = useState(params.get('join') ?? '')
  const [error, setError]       = useState('')

  function handleContinue() {
    if (!username.trim()) { setError('Please enter your name!'); return }
    localStorage.setItem('bingo_username', username.trim())
    setError('')
    setStep(2)
  }

  function create() {
    const code = generateRoomCode()
    sessionStorage.setItem('bingo_created_room', code)
    navigate(`/room/${code}`)
  }

  function join() {
    if (joinCode.trim().length !== 6) { setError('Enter a 6-character room code'); return }
    const code = joinCode.trim().toUpperCase()
    sessionStorage.removeItem('bingo_created_room')
    navigate(`/room/${code}`)
  }

  return (
    <div style={{ minHeight: '100svh', display: 'flex', alignItems: 'center', justifyContent: 'center', padding: 24 }}>
      <div className="anim-fade-up" style={{ width: '100%', maxWidth: 380 }}>

        {/* BINGO logo */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginBottom: 36 }}>
          {['B','I','N','G','O'].map((l, i) => (
            <div key={i} className="anim-pop-in"
              style={{
                '--rot': `${ROTS[i]}deg`,
                width: 56, height: 56,
                display: 'flex', alignItems: 'center', justifyContent: 'center',
                borderRadius: 16, background: LBG[i],
                border: `3px solid ${LC[i]}`,
                boxShadow: `4px 4px 0 ${LC[i]}`,
                transform: `rotate(${ROTS[i]}deg)`,
                animationDelay: `${i * 0.08}s`,
              }}>
              <span style={{ color: LC[i], fontFamily: "'Baloo 2', system-ui", fontWeight: 800, fontSize: '1.5rem' }}>
                {l}
              </span>
            </div>
          ))}
        </div>

        {/* Card */}
        <div style={{
          background: '#fffffb', border: '1.5px solid #dce2d4',
          borderRadius: 22, padding: 32,
        }}>

          {/* ── Step 1: Name ── */}
          {step === 1 && (
            <div>
              <h2 style={{ fontSize: 22, fontWeight: 800, color: '#243e34', textAlign: 'center', marginBottom: 6 }}>
                What's your name?
              </h2>
              <p style={{ fontSize: 14, color: '#8a9280', fontWeight: 600, textAlign: 'center', marginBottom: 24 }}>
                Pick a fun nickname!
              </p>

              <input
                type="text" maxLength={20} placeholder="e.g. SuperAlex" autoFocus
                value={username}
                onChange={e => { setUsername(e.target.value); setError('') }}
                onKeyDown={e => e.key === 'Enter' && handleContinue()}
                style={{
                  width: '100%', padding: '14px 18px',
                  border: '1.5px solid #c8d0be', borderRadius: 12,
                  fontSize: 15, fontWeight: 600, fontFamily: 'inherit',
                  background: '#fffffb', color: '#243e34', outline: 'none',
                  marginBottom: 6,
                }}
                onFocus={e => { e.target.style.borderColor = '#2c6247'; e.target.style.boxShadow = '0 0 0 3px rgba(44,98,71,0.12)' }}
                onBlur={e => { e.target.style.borderColor = '#c8d0be'; e.target.style.boxShadow = 'none' }}
              />

              {error && (
                <p style={{ color: '#ef4444', fontSize: 13, fontWeight: 600, textAlign: 'center', marginBottom: 8 }}>
                  {error}
                </p>
              )}

              <button onClick={handleContinue}
                style={{
                  width: '100%', marginTop: 16, padding: '14px 24px',
                  borderRadius: 12, border: 'none',
                  background: '#2c6247', color: '#fff',
                  fontSize: 15, fontWeight: 700, fontFamily: 'inherit',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#214e37'}
                onMouseLeave={e => e.currentTarget.style.background = '#2c6247'}>
                Let's Play! →
              </button>
            </div>
          )}

          {/* ── Step 2: Create / Join ── */}
          {step === 2 && (
            <div>
              {/* Back + name row */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 24 }}>
                <button onClick={() => { setStep(1); setError('') }}
                  style={{
                    width: 40, height: 40, flexShrink: 0,
                    display: 'flex', alignItems: 'center', justifyContent: 'center',
                    borderRadius: 10, border: '1.5px solid #dce2d4',
                    background: 'transparent', fontSize: 18, color: '#66705e',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f0f2e9'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  ←
                </button>
                <div>
                  <p style={{ fontSize: 11, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1px', color: '#8a9280', marginBottom: 2 }}>
                    Playing as
                  </p>
                  <p style={{ fontSize: 15, fontWeight: 800, color: '#243e34' }}>{username} 👋</p>
                </div>
              </div>

              {/* Create Room */}
              <button onClick={create}
                style={{
                  width: '100%', padding: '14px 24px', marginBottom: 20,
                  borderRadius: 12, border: 'none',
                  background: '#2c6247', color: '#fff',
                  fontSize: 15, fontWeight: 700, fontFamily: 'inherit',
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#214e37'}
                onMouseLeave={e => e.currentTarget.style.background = '#2c6247'}>
                🎮 Create Room
              </button>

              {/* Divider */}
              <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
                <div style={{ flex: 1, height: 1, background: '#e7eade', borderRadius: 2 }} />
                <span style={{ fontSize: 13, fontWeight: 700, color: '#8a9280' }}>or join</span>
                <div style={{ flex: 1, height: 1, background: '#e7eade', borderRadius: 2 }} />
              </div>

              {/* Join row */}
              <div style={{ display: 'flex', gap: 8 }}>
                <input
                  type="text" maxLength={6} placeholder="ROOM CODE"
                  autoFocus={!!params.get('join')}
                  value={joinCode}
                  onChange={e => { setJoinCode(e.target.value.toUpperCase()); setError('') }}
                  onKeyDown={e => e.key === 'Enter' && join()}
                  style={{
                    flex: 1, padding: '14px 16px',
                    border: '1.5px solid #c8d0be', borderRadius: 12,
                    fontSize: 14, fontWeight: 700, fontFamily: 'monospace',
                    background: '#fffffb', color: '#243e34', outline: 'none',
                    letterSpacing: '2px',
                  }}
                  onFocus={e => { e.target.style.borderColor = '#2c6247'; e.target.style.boxShadow = '0 0 0 3px rgba(44,98,71,0.12)' }}
                  onBlur={e => { e.target.style.borderColor = '#c8d0be'; e.target.style.boxShadow = 'none' }}
                />
                <button onClick={join}
                  style={{
                    padding: '14px 20px', flexShrink: 0,
                    borderRadius: 12, border: 'none',
                    background: '#10b981', color: '#fff',
                    fontSize: 15, fontWeight: 700, fontFamily: 'inherit',
                  }}
                  onMouseEnter={e => e.currentTarget.style.background = '#059669'}
                  onMouseLeave={e => e.currentTarget.style.background = '#10b981'}>
                  Join
                </button>
              </div>

              {error && (
                <p style={{ color: '#ef4444', fontSize: 13, fontWeight: 600, textAlign: 'center', marginTop: 12 }}>
                  {error}
                </p>
              )}
            </div>
          )}
        </div>

        {/* Step dots */}
        <div style={{ display: 'flex', justifyContent: 'center', gap: 8, marginTop: 20 }}>
          {[1, 2].map(s => (
            <div key={s} style={{
              height: 8, borderRadius: 999,
              width: step === s ? 24 : 8,
              background: step === s ? '#2c6247' : '#c8d0be',
              transition: 'all 0.3s',
            }} />
          ))}
        </div>

      </div>
    </div>
  )
}
