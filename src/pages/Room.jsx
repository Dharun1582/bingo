import { useEffect, useRef, useState } from 'react'
import { useNavigate, useParams } from 'react-router-dom'
import { v4 as uuidv4 } from 'uuid'
import Lobby from '../components/Lobby'
import GridSetup from '../components/GridSetup'
import Game from '../components/Game'
import Scoreboard from '../components/Scoreboard'
import { useAbly } from '../hooks/useAbly'
import { shuffle } from '../utils/bingo'
import { TAB_ID } from '../utils/tabId'

const PHASE = { LOBBY: 'lobby', SETUP: 'setup', PLAYING: 'playing', FINISHED: 'finished' }

export default function Room() {
  const { roomCode } = useParams()
  const navigate = useNavigate()

  // Stable player identity — read once, never changes.
  // Player ID is persisted in localStorage so the same browser always gets the same ID.
  // isHost is derived from Ably presence order, not from any stored flag.
  const meRef = useRef(null)
  if (!meRef.current) {
    const username = localStorage.getItem('bingo_username')
    if (username) {
      let playerId = localStorage.getItem('bingo_playerId')
      if (!playerId) {
        playerId = uuidv4()
        localStorage.setItem('bingo_playerId', playerId)
      }
      meRef.current = { id: playerId, username }
    }
  }
  const me = meRef.current

  // Duplicate tab detection — each JS context gets a unique TAB_ID in memory.
  // If another tab already claimed this room slot for this player, block it.
  const [isDuplicate, setIsDuplicate] = useState(false)

  useEffect(() => {
    if (!me || !roomCode) return
    const key = `bingo_slot_${roomCode}_${me.id}`
    const existing = localStorage.getItem(key)
    if (existing && existing !== TAB_ID) {
      setIsDuplicate(true)
      return
    }
    localStorage.setItem(key, TAB_ID)
    const cleanup = () => localStorage.removeItem(key)
    window.addEventListener('beforeunload', cleanup)
    return () => {
      cleanup()
      window.removeEventListener('beforeunload', cleanup)
    }
  }, [roomCode, me?.id])

  const [phase, setPhase] = useState(PHASE.LOBBY)
  const [readyPlayers, setReadyPlayers] = useState(new Set())
  const [myGrid, setMyGrid] = useState(null)
  const [playerGrids, setPlayerGrids] = useState({})
  const [calledNumbers, setCalledNumbers] = useState(new Set())
  const [turnOrder, setTurnOrder] = useState([])
  const [currentTurnIndex, setCurrentTurnIndex] = useState(0)
  const [rankings, setRankings] = useState([])
  const [chatMessages, setChatMessages] = useState([])
  const [notFound, setNotFound] = useState(false)

  useEffect(() => { if (!me) navigate(`/?join=${roomCode}`) }, [])

  const { members, publish, subscribe, connected } = useAbly(roomCode, me)

  // Once Ably presence settles (connected=true), if we're a joiner (not creator)
  // and still alone after a short grace period → the room doesn't exist.
  useEffect(() => {
    if (!connected || phase !== PHASE.LOBBY) return
    const isCreator = sessionStorage.getItem('bingo_created_room') === roomCode
    if (isCreator || members.length > 1) return
    const timer = setTimeout(() => {
      if (members.length <= 1) setNotFound(true)
    }, 2000)
    return () => clearTimeout(timer)
  }, [connected, members.length, roomCode, phase])

  // Host = the player who joined first (lowest _joinedAt timestamp from Ably).
  // Derived from live presence data — no sessionStorage flags needed.
  // All clients independently compute the same result from the same Ably data.
  const isHost = !!(me && members.length > 0 && members[0].id === me.id)

  // Auto-start game once the host sees all grids submitted
  const gameStartedRef = useRef(false)
  useEffect(() => {
    if (phase !== PHASE.SETUP) return
    if (!isHost) return
    if (members.length < 2) return
    if (gameStartedRef.current) return
    if (!members.every(m => playerGrids[m.id])) return

    gameStartedRef.current = true
    const order = shuffle(members.map(m => m.id))
    publish('host:start-game', { turnOrder: order })
    setTurnOrder(order)
    setCurrentTurnIndex(0)
    setPhase(PHASE.PLAYING)
  }, [playerGrids, members, phase, isHost])

  // All Ably event subscriptions
  useEffect(() => {
    const u1 = subscribe('player:ready',          msg => setReadyPlayers(p => new Set([...p, msg.data.playerId])))
    const u2 = subscribe('host:start-setup',      ()  => setPhase(PHASE.SETUP))
    const u3 = subscribe('player:grid-submitted', msg => setPlayerGrids(p => ({ ...p, [msg.data.playerId]: msg.data.grid })))
    const u4 = subscribe('host:start-game',       msg => { setTurnOrder(msg.data.turnOrder); setCurrentTurnIndex(0); setPhase(PHASE.PLAYING) })
    const u5 = subscribe('game:number-called',    msg => { setCalledNumbers(p => new Set([...p, msg.data.number])); setCurrentTurnIndex(p => (p + 1) % msg.data.activePlayers.length); setTurnOrder(msg.data.activePlayers) })
    const u6 = subscribe('game:turn-timeout',     msg => { setCurrentTurnIndex(p => (p + 1) % msg.data.activePlayers.length); setTurnOrder(msg.data.activePlayers) })
    const u7 = subscribe('game:player-ranked',    msg => setRankings(p => [...p, msg.data]))
    const u8 = subscribe('game:over',             msg => { setRankings(msg.data.finalRankings); setPhase(PHASE.FINISHED) })
    // Skip messages sent by me — Room.jsx already adds them locally in handleSendChat
    // to avoid the double-add from Ably echoing our own publish back to us
    const u9 = subscribe('chat:message',          msg => {
      if (msg.data.senderId !== me?.id) setChatMessages(p => [...p, msg.data])
    })
    return () => [u1,u2,u3,u4,u5,u6,u7,u8,u9].forEach(u => u())
  }, [subscribe])

  if (!me) return null

  if (isDuplicate) return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="card p-8 max-w-sm w-full text-center anim-fade-up">
        <div className="text-5xl mb-4">🚫</div>
        <h2 className="font-black text-2xl text-gray-900 mb-2">Already in this room!</h2>
        <p className="text-gray-500 font-bold text-sm mb-6">
          You have this game open in another tab. Close this tab and use the original one.
        </p>
        <button className="btn-chunky" style={{ background: '#6b7280' }} onClick={() => window.close()}>
          Close This Tab
        </button>
      </div>
    </div>
  )

  if (notFound) return (
    <div className="min-h-screen flex items-center justify-center p-6">
      <div className="card p-8 max-w-sm w-full text-center anim-fade-up">
        <div className="text-5xl mb-4">🔍</div>
        <h2 className="font-black text-2xl text-gray-900 mb-2">Room not found!</h2>
        <p className="text-gray-500 font-bold text-sm mb-6">
          This room doesn't exist or has already ended. Check the room code or start a new game!
        </p>
        <button className="btn-chunky" style={{ background: '#6366f1' }} onClick={() => navigate('/')}>
          Back to Home
        </button>
      </div>
    </div>
  )

  const allReady = members.length >= 2 && members.every(m => readyPlayers.has(m.id))

  function handleReady() {
    publish('player:ready', { playerId: me.id })
    setReadyPlayers(p => new Set([...p, me.id]))
  }
  function handleStartSetup() {
    publish('host:start-setup', {})
    setPhase(PHASE.SETUP)
  }
  function handleGridSubmit(grid) {
    setMyGrid(grid)
    setPlayerGrids(p => ({ ...p, [me.id]: grid }))
    publish('player:grid-submitted', { playerId: me.id, grid })
  }
  function handleSendChat(text) {
    const msg = { senderId: me.id, senderName: me.username, text, time: Date.now() }
    publish('chat:message', msg)
    setChatMessages(p => [...p, msg])
  }

  if (phase === PHASE.LOBBY)
    return <Lobby me={me} isHost={isHost} roomCode={roomCode} members={members}
      readyPlayers={readyPlayers} chatMessages={chatMessages} allReady={allReady}
      onReady={handleReady} onStartSetup={handleStartSetup} onSendChat={handleSendChat} />

  if (phase === PHASE.SETUP)
    return <GridSetup me={me} members={members} playerGrids={playerGrids} onGridSubmit={handleGridSubmit} />

  if (phase === PHASE.PLAYING)
    return <Game me={me} isHost={isHost} members={members} myGrid={myGrid} playerGrids={playerGrids}
      calledNumbers={calledNumbers} turnOrder={turnOrder} currentTurnIndex={currentTurnIndex}
      rankings={rankings} chatMessages={chatMessages} publish={publish} subscribe={subscribe}
      onSendChat={handleSendChat} />

  if (phase === PHASE.FINISHED)
    return <Scoreboard rankings={rankings} members={members} onPlayAgain={() => navigate('/')} />

  return null
}
