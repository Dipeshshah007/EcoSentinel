import { useEffect, useRef, useState, useCallback } from 'react'

/**
 * Subscribes to the backend's /ws/live channel and exposes the latest
 * risk_update / alert events as they stream in. Auto-reconnects on drop.
 */
export function useLiveFeed() {
  const [connected, setConnected] = useState(false)
  const [lastEvent, setLastEvent] = useState(null)
  const wsRef = useRef(null)

  const connect = useCallback(() => {
    const protocol = window.location.protocol === 'https:' ? 'wss' : 'ws'
    const url = `${protocol}://${window.location.host}/ws/live`
    const ws = new WebSocket(url)
    wsRef.current = ws

    ws.onopen = () => setConnected(true)
    ws.onclose = () => {
      setConnected(false)
      setTimeout(connect, 3000) // auto-reconnect
    }
    ws.onerror = () => ws.close()
    ws.onmessage = (evt) => {
      try {
        const parsed = JSON.parse(evt.data)
        setLastEvent({ ...parsed, receivedAt: Date.now() })
      } catch { /* ignore malformed frame */ }
    }
  }, [])

  useEffect(() => {
    connect()
    return () => wsRef.current?.close()
  }, [connect])

  return { connected, lastEvent }
}
