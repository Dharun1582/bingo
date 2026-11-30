import { getCompletedLines, isCellInCompletedLine, getBingoLetterStatus } from '../utils/bingo'

const LC  = ['#f59e0b','#10b981','#6366f1','#ef4444','#ec4899']
const LBG = ['#FEF3C7','#D1FAE5','#E0E7FF','#FEE2E2','#FCE7F3']

export default function BingoGrid({ grid, calledNumbers, onCall, isMyTurn }) {
  if (!grid) return null
  const completedLines = getCompletedLines(grid, calledNumbers)
  const letterStatus   = getBingoLetterStatus(completedLines.length)

  return (
    <div style={{ display: 'inline-block', userSelect: 'none' }}>
      {/* 5×5 grid */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(5, 48px)', gap: 6 }}>
        {grid.map((num, i) => {
          const called      = calledNumbers.has(num)
          const inLine      = isCellInCompletedLine(i, completedLines)
          const callable    = isMyTurn && !called && !!onCall

          let cellStyle = {}
          if (inLine) {
            cellStyle = {
              background: 'linear-gradient(135deg,#f59e0b,#ef4444)',
              color: '#fff', border: '2px solid #1a1a1a', boxShadow: '3px 3px 0 #1a1a1a',
            }
          } else if (called) {
            cellStyle = {
              background: '#f7f8f2', color: '#c8d0be',
              textDecoration: 'line-through', border: '1.5px solid #e7eade',
            }
          } else if (callable) {
            cellStyle = {
              background: '#e8f4e8', color: '#2c6247',
              border: '2px solid #2c6247', boxShadow: '2px 2px 0 #2c6247',
            }
          } else {
            cellStyle = {
              background: '#fffffb', color: '#243e34', border: '1.5px solid #dce2d4',
            }
          }

          return callable ? (
            <button key={i} onClick={() => onCall(num)}
              style={{ width: 48, height: 48, borderRadius: 10, fontWeight: 800, fontSize: 14, fontFamily: 'inherit', transition: 'all 0.15s', ...cellStyle }}
              onMouseEnter={e => { e.currentTarget.style.background = '#c8e8c8'; e.currentTarget.style.transform = 'scale(1.08)' }}
              onMouseLeave={e => { e.currentTarget.style.background = '#e8f4e8'; e.currentTarget.style.transform = 'scale(1)' }}>
              {num}
            </button>
          ) : (
            <div key={i}
              style={{ width: 48, height: 48, borderRadius: 10, fontWeight: 800, fontSize: 14, display: 'flex', alignItems: 'center', justifyContent: 'center', transition: 'all 0.3s', ...cellStyle }}>
              {num}
            </div>
          )
        })}
      </div>

    </div>
  )
}

export function OpponentProgress({ name, isTurn, rank, calledNumbers, grid }) {
  const completedLines = grid ? getCompletedLines(grid, calledNumbers) : []
  const letterStatus   = getBingoLetterStatus(completedLines.length)

  return (
    <div style={{
      display: 'flex', alignItems: 'center', gap: 10, padding: '10px 14px', borderRadius: 12,
      background: isTurn ? '#e8f4e8' : '#f7f8f2',
      border: `1.5px solid ${isTurn ? '#2c6247' : '#dce2d4'}`,
      transition: 'all 0.2s',
    }}>
      {isTurn && <span style={{ width: 8, height: 8, borderRadius: '50%', background: '#2c6247', flexShrink: 0 }} className="anim-pulse" />}
      <span style={{ fontWeight: 700, fontSize: 14, color: '#243e34', flex: 1, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }}>{name}</span>
      {rank != null && (
        <span style={{ fontSize: 12, fontWeight: 700, padding: '2px 8px', borderRadius: 999, background: '#FEF3C7', color: '#D97706', border: '1.5px solid #F59E0B', flexShrink: 0 }}>
          #{rank}
        </span>
      )}
      <div style={{ display: 'flex', gap: 3, flexShrink: 0 }}>
        {['B','I','N','G','O'].map((l, i) => (
          <span key={l} style={{
            width: 22, height: 22, display: 'flex', alignItems: 'center', justifyContent: 'center',
            borderRadius: 6, fontWeight: 800, fontSize: 11, fontFamily: "'Baloo 2', system-ui",
            transition: 'all 0.3s',
            ...(letterStatus[i] ? {
              background: LC[i], color: '#fff', border: `1.5px solid ${LC[i]}`,
            } : {
              background: LBG[i], color: LC[i], border: `1.5px solid ${LC[i]}40`, opacity: 0.5,
            }),
          }}>
            {l}
          </span>
        ))}
      </div>
    </div>
  )
}
