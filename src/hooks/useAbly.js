import { createClient } from '@ably/pubsub-device'
import { useCallback, useEffect, useRef, useState } from 'react'

// One Ably client for the whole app — never recreate it
let ablyClient = null

function getAblyClient(clientId) {
  if (!ablyClient) {
    ablyClient = createClient({
      key: import.meta.env.VITE_ABLY_API_KEY,
      clientId,
    })
  }
  return ablyClient
}

export function useAbly(roomCode, playerInfo) {
  const channelRef = useRef(null)
  const [members, setMembers] = useState([])
  const [connected, setConnected] = useState(false)

  useEffect(() => {
    if (!roomCode || !playerInfo?.id) return

    const client = getAblyClient(playerInfo.id)
    const channel = client.channels.get(`bingo-room-${roomCode}`)
    channelRef.current = channel

    async function setup() {
      try {
        async function refreshMembers() {
          const list = await channel.presence.get()
          // Include Ably's timestamp so we can determine host (first to join)
          // Sort ascending by timestamp → index 0 is always the host
          const valid = list
            .filter(m => m.data?.id && m.data?.username)
            .sort((a, b) => a.timestamp - b.timestamp)
            .map(m => ({ ...m.data, _joinedAt: m.timestamp }))
          setMembers(valid)
        }

        await channel.presence.subscribe(() => refreshMembers())
        await channel.presence.enter(playerInfo)
        await refreshMembers()
        setConnected(true)
      } catch (err) {
        console.error('Ably error:', err?.message ?? err)
      }
    }

    setup()

    return () => {
      setConnected(false)
      channel.presence.unsubscribe()
      channel.presence.leave().catch(() => {})
    }
  }, [roomCode, playerInfo?.id])

  const publish = useCallback((eventName, data) => {
    channelRef.current?.publish(eventName, data).catch(err =>
      console.error('publish error:', err?.message)
    )
  }, [])

  const subscribe = useCallback((eventName, cb) => {
    const ch = channelRef.current
    if (!ch) return () => {}
    ch.subscribe(eventName, cb)
    return () => ch.unsubscribe(eventName, cb)
  }, [])

  return { members, publish, subscribe, connected }
}
