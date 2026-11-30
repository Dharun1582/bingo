import { useState } from 'react'
import Chat from './Chat'

const LC   = ['#f59e0b','#10b981','#6366f1','#ef4444','#ec4899']
const LBG  = ['#FEF3C7','#D1FAE5','#E0E7FF','#FEE2E2','#FCE7F3']
const ROTS = [-5, 3, -4, 5, -3]

const AV_BG = ['#e2d8f9','#ffd9bd','#f4cdda','#d8e8f6','#c8ead6']

function avatarBg(id) {
  let h = 0; for (const c of id) h = c.charCodeAt(0) + ((h << 5) - h)
  return AV_BG[Math.abs(h) % AV_BG.length]
}

function statusLine(member, members, me) {
  if (members[0]?.id === member.id) return 'Bringing everyone together'
  if (member.id === me.id) return 'Your lucky seat awaits'
  return 'Here for the good vibes'
}

function copyFallback(text) {
  const el = document.createElement('textarea')
  el.value = text
  el.style.cssText = 'position:fixed;top:0;left:0;opacity:0;pointer-events:none'
  document.body.appendChild(el)
  el.focus(); el.select(); el.setSelectionRange(0, 99999)
  try { document.execCommand('copy') } catch {}
  document.body.removeChild(el)
}

function Icon({ name, className = '' }) {
  const paths = {
    users:  <><circle cx="9" cy="8" r="3" /><path d="M3 21v-3a6 6 0 0 1 12 0v3M16 5a3 3 0 0 1 0 6m3 10v-3a6 6 0 0 0-3-5" /></>,
    check:  <path d="m5 12 4 4L19 6" />,
    link:   <path d="m10 13 4-4m-5 7-1 1a4 4 0 0 1-6-6l4-4a4 4 0 0 1 6 0m0 10a4 4 0 0 0 6 0l4-4a4 4 0 0 0-6-6l-1 1" />,
    spark:  <path d="m12 2 3 7 7 3-7 3-3 7-3-7-7-3 7-3 3-7Z" />,
    exit:   <path d="M9 4H4v16h5m5-13 5 5-5 5M9 12h11" />,
  }
  return (
    <svg className={`h-5 w-5 shrink-0 ${className}`} viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      {paths[name]}
    </svg>
  )
}

export default function Lobby({
  me, isHost, roomCode, members, readyPlayers,
  chatMessages, allReady, onReady, onStartSetup, onSendChat,
}) {
  const [copied, setCopied] = useState(false)
  const iAmReady   = readyPlayers.has(me.id)
  const readyCount = members.filter(m => readyPlayers.has(m.id)).length

  function copy() {
    const url = `${window.location.origin}/room/${roomCode}`
    if (navigator.clipboard) {
      navigator.clipboard.writeText(url).catch(() => copyFallback(url))
    } else {
      copyFallback(url)
    }
    setCopied(true)
    setTimeout(() => setCopied(false), 3000)
  }

  return (
    <div className="min-h-screen overflow-x-hidden" style={{ background: '#f7f8f2', color: '#243e34' }}>
      <main className="px-5 pb-10 pt-9 md:px-10 md:pt-12" style={{ width: '88%', maxWidth: 1600, marginLeft: 'auto', marginRight: 'auto' }}>

        {/* Page heading */}
        <div style={{ marginBottom: 32 }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: 8, marginBottom: 12, fontSize: 12, fontWeight: 700, textTransform: 'uppercase', letterSpacing: '2px', color: '#64755d' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#db8b52', display: 'inline-block' }} />
            Let the good times roll
          </div>
            {/* BINGO tiles + room code button on the same row */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', flexWrap: 'wrap', gap: 20, marginBottom: 12 }}>
              <div style={{ display: 'flex', gap: 8 }}>
                {['B','I','N','G','O'].map((l, i) => (
                  <div key={i} style={{
                    width: 48, height: 48, display: 'flex', alignItems: 'center', justifyContent: 'center',
                    borderRadius: 16, background: LBG[i], border: `2.5px solid ${LC[i]}`,
                    boxShadow: `3px 3px 0 ${LC[i]}`, transform: `rotate(${ROTS[i]}deg)`,
                  }}>
                    <span style={{ color: LC[i], fontFamily: "'Baloo 2', system-ui", fontWeight: 800, fontSize: '1.3rem' }}>{l}</span>
                  </div>
                ))}
              </div>

              {/* Room code share button */}
              <button onClick={copy}
                style={{
                  display: 'flex', alignItems: 'center', gap: 12,
                  padding: '12px 20px', borderRadius: 12,
                  border: '1px solid #dbe1d3', background: '#f0f2e9',
                  fontSize: 14, fontFamily: 'inherit', flexShrink: 0,
                }}
                onMouseEnter={e => e.currentTarget.style.background = '#e6ead8'}
                onMouseLeave={e => e.currentTarget.style.background = '#f0f2e9'}>
                <span style={{ color: '#63705d' }}>Room code</span>
                <span style={{ fontFamily: 'monospace', fontWeight: 700, letterSpacing: '2px', color: '#243e34' }}>{roomCode}</span>
                <Icon name={copied ? 'check' : 'link'} className="h-4 w-4" />
              </button>
            </div>

            <p style={{ fontSize: 15, color: '#66705e' }}>
              A little luck. A little rivalry. A whole lot of bingo.
            </p>
          </div>

        {/* Two-column grid */}
        <div className="lobby-grid">

          {/* ── Players section ── */}
          <section className="min-w-0 overflow-hidden rounded-[22px]"
            style={{ border: '1px solid #dce2d4', background: '#fffffb' }}>

            {/* Section header */}
            <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', padding: '20px 28px', borderBottom: '1px solid #e7eade' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
                <Icon name="users" />
                <h2 className="text-lg font-bold">The players</h2>
                <span style={{ background: '#edf0e5', borderRadius: 6, padding: '2px 8px', fontSize: 12, fontWeight: 600 }}>
                  {members.length}/5
                </span>
              </div>
              <span style={{ fontSize: 12, fontWeight: 500, color: '#61705d' }}>
                {readyCount} of {members.length} ready
              </span>
            </div>

            {/* Player list */}
            <div style={{ padding: 24, display: 'flex', flexDirection: 'column', gap: 10 }}>
              {members.map(member => {
                const isReady = readyPlayers.has(member.id)
                const isFirst = members[0]?.id === member.id
                const isMe    = member.id === me.id
                return (
                  <div key={member.id}
                    style={{
                      display: 'flex', alignItems: 'center', justifyContent: 'space-between',
                      gap: 8, minHeight: 78, borderRadius: 12,
                      border: `1px solid ${isMe ? '#bdd1b7' : '#e8eadf'}`,
                      background: isMe ? '#f3f7ed' : '#fcfcf7',
                      padding: '12px 16px',
                    }}>
                    {/* Avatar + info */}
                    <div style={{ display: 'flex', alignItems: 'center', gap: 14, minWidth: 0 }}>
                      <div style={{
                        width: 48, height: 48, borderRadius: 16, flexShrink: 0,
                        display: 'flex', alignItems: 'center', justifyContent: 'center',
                        fontWeight: 600, fontSize: 22,
                        background: avatarBg(member.id), color: '#263f35',
                      }}>
                        {member.username[0].toUpperCase()}
                      </div>
                      <div>
                        <div style={{ display: 'flex', flexWrap: 'wrap', alignItems: 'center', gap: 8, marginBottom: 3 }}>
                          <span style={{ fontWeight: 700 }}>{member.username}</span>
                          {isMe && <span style={{ fontSize: 12, color: '#66705e' }}>(you)</span>}
                          {isFirst && (
                            <span style={{ background: '#f2e9cd', color: '#74602c', borderRadius: 4, padding: '2px 6px', fontSize: 12, fontWeight: 600 }}>Host</span>
                          )}
                        </div>
                        <span style={{ fontSize: 12, color: '#68725f' }}>
                          {statusLine(member, members, me)}
                        </span>
                      </div>
                    </div>
                    {/* Ready status */}
                    <div style={{ display: 'flex', flexShrink: 0, alignItems: 'center', gap: 6, fontSize: 12, fontWeight: 600, color: isReady ? '#397349' : '#727563' }}>
                      {isReady
                        ? <><Icon name="check" className="h-4 w-4" />Ready</>
                        : <><span style={{ width: 6, height: 6, borderRadius: '50%', background: '#aaa98c', display: 'inline-block' }} />Not ready</>
                      }
                    </div>
                  </div>
                )
              })}

              {/* Invite slot — shown when room is not full */}
              {members.length < 5 && (
                <button onClick={copy}
                  className="flex w-full items-center justify-center gap-2 rounded-xl border border-dashed text-sm transition-colors"
                  style={{ minHeight: 64, borderColor: '#cdd5c2', color: '#65715d' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f4f6ed'}
                  onMouseLeave={e => e.currentTarget.style.background = 'transparent'}>
                  <span style={{ fontSize: '1.2rem' }}>+</span> There's room for more. Invite a friend!
                </button>
              )}
            </div>

            {/* Action footer */}
            <div style={{ borderTop: '1px solid #e7eade', background: '#f8f9f1', padding: '20px 24px 24px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1.25fr 1fr', gap: 12, marginBottom: 16 }}>
                {/* Ready button */}
                <button onClick={!iAmReady ? onReady : undefined}
                  className="flex items-center justify-center gap-2 rounded-xl font-bold text-white transition-colors"
                  style={{
                    minHeight: 52,
                    background: iAmReady ? '#3d7a56' : '#2c6247',
                    cursor: iAmReady ? 'default' : 'pointer',
                    opacity: iAmReady ? 0.85 : 1,
                  }}
                  onMouseEnter={e => { if (!iAmReady) e.currentTarget.style.background = '#214e37' }}
                  onMouseLeave={e => { if (!iAmReady) e.currentTarget.style.background = '#2c6247' }}>
                  <Icon name="check" />{iAmReady ? "I'm ready!" : "I'm ready"}
                </button>
                {/* Share button */}
                <button onClick={copy}
                  className="flex items-center justify-center gap-2 rounded-xl border text-sm font-bold transition-colors"
                  style={{ minHeight: 52, borderColor: '#d4dcc9', background: '#fffffa', color: '#243e34', cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#f4f6ed'}
                  onMouseLeave={e => e.currentTarget.style.background = '#fffffa'}>
                  <Icon name={copied ? 'check' : 'link'} className="h-4 w-4" />
                  {copied ? 'Link copied!' : 'Share room'}
                </button>
              </div>

              {/* Start Game — host sees this when everyone is ready */}
              {isHost && allReady && (
                <button onClick={onStartSetup}
                  className="mb-4 w-full flex items-center justify-center rounded-xl font-bold text-white transition-colors"
                  style={{ minHeight: 52, background: '#f59e0b', cursor: 'pointer' }}
                  onMouseEnter={e => e.currentTarget.style.background = '#d97706'}
                  onMouseLeave={e => e.currentTarget.style.background = '#f59e0b'}>
                  Start Game →
                </button>
              )}

              <p className="flex items-center justify-center gap-2 text-center text-xs"
                style={{ color: '#66715f' }}>
                <span className="h-1.5 w-1.5 rounded-full" style={{ background: '#cc9e58' }} />
                {iAmReady
                  ? isHost
                    ? allReady ? 'Everyone is ready — kick things off!' : 'Waiting for the others to get ready.'
                    : "You're all set! Waiting for the host to start."
                  : 'Get comfy. The host will start when everyone is ready.'}
              </p>
            </div>
          </section>

          {/* ── Chat section ── */}
          <section className="flex min-w-0 flex-col overflow-hidden rounded-[22px]"
            style={{ height: 590, border: '1px solid #dce2d4', background: '#fffffb' }}>
            <Chat messages={chatMessages} me={me} onSend={onSendChat} memberCount={members.length} />
          </section>

        </div>

        {/* Info banner */}
        <div className="mt-6 flex flex-col items-center justify-between gap-4 rounded-2xl border px-6 py-4 sm:flex-row"
          style={{ borderColor: '#e3e6d6', background: '#eef1e3' }}>
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-full"
              style={{ background: '#e1e7cf', color: '#63784c' }}>
              <Icon name="spark" />
            </div>
            <div>
              <h3 className="text-sm font-bold">Five lines to win. One BINGO to rule them all.</h3>
              <p className="mt-0.5 text-xs" style={{ color: '#66705c' }}>
                Match your numbers, complete a line, and don't forget to shout BINGO!
              </p>
            </div>
          </div>
          <span className="shrink-0 rounded-full border px-3 py-1.5 text-xs font-semibold"
            style={{ borderColor: '#d4dcc6' }}>
            2–5 players · Numbers 1–25
          </span>
        </div>

        {/* Footer */}
        <footer className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t pt-6 text-xs"
          style={{ borderColor: '#e1e5d8', color: '#6c7564' }}>
          <span>One number at a time. May the luckiest player win.</span>
          <span>Multiplayer · Up to 5 players</span>
          <button onClick={copy}
            className="flex items-center gap-2 text-xs font-semibold"
            style={{ minHeight: 44 }}>
            <Icon name={copied ? 'check' : 'link'} className="h-4 w-4" />
            {copied ? 'Link copied!' : 'Share room link'}
          </button>
        </footer>

      </main>
    </div>
  )
}
