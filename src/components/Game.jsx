import { useEffect, useRef, useState } from 'react'
import BingoGrid, { OpponentProgress } from './BingoGrid'
import Chat from './Chat'
import { countCompletedLines, getCompletedLines, getBingoLetterStatus } from '../utils/bingo'

const LC   = ['#f59e0b','#10b981','#6366f1','#ef4444','#ec4899']
const ROTS = [-5, 3, -4, 5, -3]

export default function Game({
  me, isHost, members, myGrid, playerGrids,
  calledNumbers, turnOrder, currentTurnIndex,
  rankings, chatMessages, publish, subscribe, onSendChat,
}) {
  const [timeLeft, setTimeLeft]       = useState(20)
  const [activePlayers, setActivePlayers] = useState(turnOrder)
  const timerRef = useRef(null)

  const currentPlayerId = activePlayers[currentTurnIndex % Math.max(activePlayers.length, 1)]
  const isMyTurn  = currentPlayerId === me.id
  const rankedIds = new Set(rankings.map(r => r.id))

  useEffect(() => { setActivePlayers(turnOrder) }, [turnOrder])

  useEffect(() => {
    setTimeLeft(20)
    clearInterval(timerRef.current)
    timerRef.current = setInterval(() => {
      setTimeLeft(p => {
        if (p <= 1) {
          clearInterval(timerRef.current)
          if (isHost) publish('game:turn-timeout', { activePlayers })
          return 0
        }
        return p - 1
      })
    }, 1000)
    return () => clearInterval(timerRef.current)
  }, [currentTurnIndex, currentPlayerId])

  useEffect(() => {
    if (!isHost) return
    for (const player of members) {
      if (rankedIds.has(player.id)) continue
      const grid = playerGrids[player.id]
      if (!grid) continue
      if (countCompletedLines(grid, calledNumbers) >= 5) {
        const rank = rankings.length + 1
        publish('game:player-ranked', { id: player.id, username: player.username, rank })
        const remaining = activePlayers.filter(id => id !== player.id)
        if (remaining.length <= 1) {
          const last = members.find(m => !rankedIds.has(m.id) && m.id !== player.id)
          publish('game:over', { finalRankings: [
            ...rankings,
            { id: player.id, username: player.username, rank },
            ...(last ? [{ id: last.id, username: last.username, rank: rank + 1 }] : []),
          ]})
        } else {
          publish('game:turn-timeout', { activePlayers: remaining })
        }
      }
    }
  }, [calledNumbers])

  function callNumber(num) {
    if (!isMyTurn || calledNumbers.has(num)) return
    clearInterval(timerRef.current)
    publish('game:number-called', { number: num, activePlayers })
  }

  const currentName    = members.find(m => m.id === currentPlayerId)?.username ?? '?'
  const timerPct       = (timeLeft / 20) * 100
  const urgent         = timeLeft <= 7
  const myLines        = myGrid ? getCompletedLines(myGrid, calledNumbers) : []
  const myLetterStatus = getBingoLetterStatus(myLines.length)

  const LC  = ['#f59e0b','#10b981','#6366f1','#ef4444','#ec4899']
  const LBG = ['#FEF3C7','#D1FAE5','#E0E7FF','#FEE2E2','#FCE7F3']

  const card = { background: '#fffffb', border: '1px solid #dce2d4', borderRadius: 22 }

  return (
    <div style={{ minHeight: '100svh', background: '#f7f8f2', padding: '24px 20px' }}>
      <div style={{ width: '88%', maxWidth: 1400, marginLeft: 'auto', marginRight: 'auto', display: 'flex', flexDirection: 'column', gap: 20 }}>

        {/* Turn banner */}
        <div style={{ ...card, padding: '16px 24px' }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 16 }}>
            {/* BINGO logo */}
            <div style={{ display: 'flex', gap: 6, flexShrink: 0 }}>
              {['B','I','N','G','O'].map((l, i) => (
                <div key={i} style={{
                  width: 36, height: 36, display: 'flex', alignItems: 'center', justifyContent: 'center',
                  borderRadius: 10, background: LBG[i], border: `2px solid ${LC[i]}`,
                  boxShadow: `2px 2px 0 ${LC[i]}`, transform: `rotate(${ROTS[i]}deg)`,
                }}>
                  <span style={{ color: LC[i], fontFamily: "'Baloo 2', system-ui", fontWeight: 800, fontSize: '1rem' }}>{l}</span>
                </div>
              ))}
            </div>

            {/* Turn info */}
            <div style={{ flex: 1, display: 'flex', justifyContent: 'center' }}>
              <div style={{
                padding: '8px 20px', borderRadius: 16, textAlign: 'center',
                background: isMyTurn ? '#e8f4e8' : '#f7f8f2',
                border: `1.5px solid ${isMyTurn ? '#2c6247' : '#dce2d4'}`,
              }}>
                <span style={{ fontWeight: 700, fontSize: 14, color: isMyTurn ? '#2c6247' : '#66705e' }}>
                  {isMyTurn ? '🎯 Your turn! Pick a number' : `⏳ ${currentName}'s turn`}
                </span>
              </div>
            </div>

            {/* Timer */}
            <div style={{ fontWeight: 800, fontSize: 24, fontFamily: 'monospace', flexShrink: 0, color: urgent ? '#ef4444' : isMyTurn ? '#2c6247' : '#8a9280' }}>
              {timeLeft}s
            </div>
          </div>

          {/* Timer bar */}
          <div style={{ marginTop: 12, height: 8, borderRadius: 999, overflow: 'hidden', background: '#e7eade' }}>
            <div style={{
              height: '100%', borderRadius: 999,
              width: `${timerPct}%`, transition: 'width 1s linear',
              background: urgent ? 'linear-gradient(90deg,#ef4444,#f97316)' : 'linear-gradient(90deg,#f59e0b,#2c6247)',
            }} />
          </div>
        </div>

        {/* Main layout */}
        <div className="game-grid">

          {/* Left column */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* My grid — cells are clickable on your turn */}
            <div style={{ ...card, padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 16 }}>
                <h3 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: '#8a9280' }}>
                  Your Grid
                </h3>
                {isMyTurn && (
                  <span style={{ fontSize: 12, fontWeight: 600, color: '#2c6247', background: '#e8f4e8', padding: '3px 10px', borderRadius: 999, border: '1px solid #2c6247' }}>
                    Tap a number to call it
                  </span>
                )}
              </div>
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: 16 }}>
                <BingoGrid grid={myGrid} calledNumbers={calledNumbers} onCall={callNumber} isMyTurn={isMyTurn} />
                {/* BINGO progress — horizontal chips below grid */}
                <div style={{ display: 'flex', gap: 8 }}>
                  {['B','I','N','G','O'].map((l, i) => {
                    const done = myLetterStatus[i]
                    return (
                      <div key={l} style={{
                        width: 48, height: 40, display: 'flex', flexDirection: 'column',
                        alignItems: 'center', justifyContent: 'center', gap: 2,
                        borderRadius: 10, fontFamily: "'Baloo 2', system-ui",
                        transition: 'all 0.4s',
                        ...(done ? {
                          background: LC[i], color: '#fff',
                          boxShadow: `0 3px 10px ${LC[i]}55`,
                          border: `2px solid ${LC[i]}`,
                        } : {
                          background: LBG[i], color: LC[i],
                          border: `2px dashed ${LC[i]}80`,
                          opacity: 0.55,
                        }),
                      }}>
                        <span style={{ fontWeight: 800, fontSize: 15, lineHeight: 1 }}>{l}</span>
                        {done && <span style={{ fontSize: 8, fontWeight: 700, opacity: 0.85 }}>✓</span>}
                      </div>
                    )
                  })}
                </div>
              </div>
            </div>

            {/* Called numbers */}
            <div style={{ ...card, padding: 24 }}>
              <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: 12 }}>
                <h3 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: '#8a9280' }}>
                  Called
                </h3>
                <span style={{ fontSize: 13, fontWeight: 600, color: '#8a9280' }}>{calledNumbers.size} / 25</span>
              </div>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: 6 }}>
                {[...calledNumbers].map(n => (
                  <span key={n} style={{
                    width: 32, height: 32, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    borderRadius: 8, fontWeight: 800, fontSize: 12,
                    background: '#e8f4e8', color: '#2c6247', border: '1.5px solid #2c6247',
                  }}>
                    {n}
                  </span>
                ))}
                {calledNumbers.size === 0 && (
                  <span style={{ fontSize: 13, color: '#8a9280', fontWeight: 600 }}>No numbers called yet</span>
                )}
              </div>
            </div>
          </div>

          {/* Right sidebar */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: 20 }}>

            {/* Opponents */}
            <div style={{ ...card, padding: 24 }}>
              <h3 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: '#8a9280', marginBottom: 12 }}>
                Opponents
              </h3>
              <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                {members.filter(m => m.id !== me.id).map(member => (
                  <OpponentProgress
                    key={member.id}
                    name={member.username}
                    isTurn={member.id === currentPlayerId}
                    rank={rankings.find(r => r.id === member.id)?.rank}
                    calledNumbers={calledNumbers}
                    grid={playerGrids[member.id]}
                  />
                ))}
              </div>
            </div>

            {/* Live rankings */}
            {rankings.length > 0 && (
              <div style={{ ...card, padding: 24 }}>
                <h3 style={{ fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '1.5px', color: '#8a9280', marginBottom: 12 }}>
                  Rankings
                </h3>
                <div style={{ display: 'flex', flexDirection: 'column', gap: 8 }}>
                  {rankings.map(r => (
                    <div key={r.id} style={{ display: 'flex', alignItems: 'center', gap: 8 }}>
                      <span style={{ fontWeight: 800, fontSize: 14, color: '#f59e0b' }}>#{r.rank}</span>
                      <span style={{ fontWeight: 700, fontSize: 14, color: '#243e34' }}>{r.username}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            {/* Chat */}
            <div style={{ ...card, height: 320, minHeight: 200, maxHeight: 600, display: 'flex', flexDirection: 'column', overflow: 'hidden', resize: 'vertical' }}>
              <Chat messages={chatMessages} me={me} onSend={onSendChat} title="Live Chat" compact />
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}
