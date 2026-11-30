import { useEffect, useRef, useState } from 'react'

const AV_BG = ['#e2d8f9','#ffd9bd','#f4cdda','#d8e8f6','#c8ead6']

function avatarBg(id) {
  let h = 0; for (const c of id) h = c.charCodeAt(0) + ((h << 5) - h)
  return AV_BG[Math.abs(h) % AV_BG.length]
}

function fmtTime(ts) {
  if (!ts) return ''
  return new Date(ts).toLocaleTimeString([], { hour: 'numeric', minute: '2-digit' })
}

function SendIcon() {
  return (
    <svg width="18" height="18" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" strokeLinejoin="round">
      <path d="m3 3 18 9-18 9 3-9-3-9Zm3 9h15" />
    </svg>
  )
}

export default function Chat({ messages, me, onSend, memberCount, title = 'The pre-game chatter', compact = false }) {
  const [input, setInput] = useState('')
  const chatRef = useRef(null)

  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTo({ top: chatRef.current.scrollHeight, behavior: 'smooth' })
    }
  }, [messages])

  function send(e) {
    e?.preventDefault()
    if (!input.trim()) return
    onSend(input.trim())
    setInput('')
  }

  return (
    <div style={{ display: 'flex', flexDirection: 'column', height: '100%' }}>

      {/* Header */}
      <div style={{
        display: 'flex', alignItems: 'center', justifyContent: 'space-between',
        padding: '20px 24px', borderBottom: '1px solid #e7eade', flexShrink: 0,
      }}>
        <h2 style={{ fontSize: 18, fontWeight: 700, color: '#243e34' }}>{title}</h2>
        {memberCount != null && (
          <span style={{ display: 'flex', alignItems: 'center', gap: 6, fontSize: 12, color: '#58704e' }}>
            <span style={{ width: 6, height: 6, borderRadius: '50%', background: '#6b915a', display: 'inline-block' }} />
            {memberCount} in the room
          </span>
        )}
      </div>

      {/* Messages */}
      <div ref={chatRef} role="log" aria-live="polite"
        style={{ flex: 1, overflowY: 'auto', padding: '20px 24px', minHeight: 0 }}>
        <div style={{ display: 'flex', flexDirection: 'column', gap: compact ? 10 : 20 }}>

          {/* System pill */}
          <div style={{ textAlign: 'center' }}>
            <span style={{ background: '#f1f3e9', color: '#6b735e', borderRadius: 999, padding: '4px 12px', fontSize: 12 }}>
              The beginning of something fun
            </span>
          </div>

          {messages.length === 0 && (
            <p style={{ textAlign: 'center', fontSize: 12, color: '#6b735e' }}>
              No messages yet. Say hello!
            </p>
          )}

          {messages.map((msg, i) => {
            const isMe  = msg.senderId === me.id
            const avSz  = compact ? 26 : 36
            const fMsg  = compact ? 12 : 14
            const fName = compact ? 11 : 14
            const pad   = compact ? '6px 10px' : '10px 14px'
            const gap   = compact ? 8 : 12
            return (
              <div key={i} style={{ display: 'flex', alignItems: 'flex-start', gap, flexDirection: isMe ? 'row-reverse' : 'row' }}>
                {/* Avatar */}
                <div style={{
                  width: avSz, height: avSz, borderRadius: compact ? 7 : 10, flexShrink: 0,
                  display: 'flex', alignItems: 'center', justifyContent: 'center',
                  fontWeight: 600, fontSize: compact ? 12 : 16,
                  background: avatarBg(msg.senderId), color: '#263f35',
                }}>
                  {msg.senderName?.[0]?.toUpperCase() ?? '?'}
                </div>
                {/* Content */}
                <div style={{ minWidth: 0, flex: 1, display: 'flex', flexDirection: 'column', alignItems: isMe ? 'flex-end' : 'flex-start' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 6, marginBottom: compact ? 3 : 6, flexDirection: isMe ? 'row-reverse' : 'row' }}>
                    <span style={{ fontSize: fName, fontWeight: 700, color: '#243e34' }}>{msg.senderName}</span>
                    {msg.time && (
                      <span style={{ fontSize: 11, color: '#747969' }}>{fmtTime(msg.time)}</span>
                    )}
                  </div>
                  <div style={{
                    display: 'inline-block', maxWidth: '88%',
                    background: isMe ? '#dfeacb' : '#f2f3eb',
                    color: '#243e34',
                    borderRadius: isMe ? '12px 12px 3px 12px' : '12px 12px 12px 3px',
                    padding: pad, fontSize: fMsg, lineHeight: 1.5,
                    wordBreak: 'break-word',
                  }}>
                    {msg.text}
                  </div>
                </div>
              </div>
            )
          })}
        </div>
      </div>

      {/* Input */}
      <form onSubmit={send} style={{ borderTop: '1px solid #e7eade', padding: compact ? '10px 12px' : 16, flexShrink: 0 }}>
        <div style={{
          display: 'flex', alignItems: 'center', gap: 8,
          border: '1px solid #dfe4d5', borderRadius: 12,
          background: '#fafbf5', padding: compact ? '4px 4px 4px 10px' : '6px 6px 6px 14px',
        }}>
          <input
            value={input}
            onChange={e => setInput(e.target.value)}
            onKeyDown={e => e.key === 'Enter' && !e.shiftKey && send(e)}
            maxLength={500}
            placeholder={compact ? 'Say something…' : 'A little friendly trash talk?'}
            style={{
              flex: 1, minWidth: 0, minHeight: compact ? 32 : 44, background: 'transparent',
              border: 'none', outline: 'none', fontSize: compact ? 12 : 14, color: '#243e34',
              fontFamily: 'inherit',
            }}
          />
          <button type="submit" disabled={!input.trim()}
            style={{
              width: compact ? 32 : 44, height: compact ? 32 : 44, flexShrink: 0, borderRadius: 8,
              display: 'flex', alignItems: 'center', justifyContent: 'center',
              background: '#dfeacb', color: '#35563c', border: 'none',
              opacity: input.trim() ? 1 : 0.45,
            }}>
            <SendIcon />
          </button>
        </div>
        {!compact && (
          <p style={{ marginTop: 10, textAlign: 'center', fontSize: 12, color: '#747b69' }}>
            Keep it friendly. Save the competition for the cards.
          </p>
        )}
      </form>

    </div>
  )
}
