// apps/fe/src/features/scene/ws/useGameSocket.ts
import { useEffect, useRef, useState } from "react"
import { GameSocket, type ConnectionState } from "../ws/connect"

type IncomingMessage = { type: "ping"; payload?: unknown; senderId: string }

export function useGameSocket(sceneId: string | null) {
  const socketRef = useRef<GameSocket | null>(null)
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("idle")

  useEffect(() => {
    const socket = new GameSocket(`${wsBaseUrl()}/api/ws/scene`)
    socketRef.current = socket

    const unsubscribeState = socket.onStateChange(setConnectionState)
    const unsubscribeMessage = socket.onMessage((event) => {
      let message: IncomingMessage
      try {
        message = JSON.parse(event.data)
      } catch {
        console.error("received malformed WS message", event.data)
        return
      }
      // step 3: just log it, nothing else
      console.log("WS message received:", message)
    })

    socket.connect()

    return () => {
      unsubscribeState()
      unsubscribeMessage()
      socket.close()
      socketRef.current = null
    }
  }, [])

  useEffect(() => {
    if (!sceneId || connectionState !== "connected") return
    socketRef.current?.send({ type: "scene", action: "join", sceneId })
  }, [sceneId, connectionState])

  const sendPing = (payload?: unknown) => {
    socketRef.current?.send({ type: "ping", payload })
  }

  return { connectionState, sendPing }
}

function wsBaseUrl() {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:"
  return `${protocol}//${window.location.host}`
}
