import { useEffect, useRef, useState } from "react"
import { useSceneStore } from "@/features/scene/store"
import { GameSocket, type ConnectionState } from "../ws/connect"
import type { ServerToClient } from "@vtt/shared/types"

export function useGameSocket(sceneId: string | null) {
  const socketRef = useRef<GameSocket | null>(null)
  const [connectionState, setConnectionState] =
    useState<ConnectionState>("idle")

  useEffect(() => {
    const socket = new GameSocket(`${wsBaseUrl()}/api/ws/scene`)
    socketRef.current = socket

    const unsubscribeState = socket.onStateChange(setConnectionState)

    const unsubscribeMessage = socket.onMessage((event) => {
      let message: ServerToClient
      try {
        message = JSON.parse(event.data)
      } catch {
        console.error("received malformed WS message", event.data)
        return
      }

      if (message.type === "token" && message.action === "move") {
        useSceneStore.getState().updateTokenPosition(message.tokenId, {
          x: message.x,
          y: message.y,
        })
        return
      }

      if (message.type === "token" && message.action === "updated") {
        useSceneStore.getState().applyAuthoritativeTokenUpdate(message.token)
        return
      }

      // token:created / token:deleted / presence / user —
      // not handled yet, that's step 5 (updated) and step 7 (presence/user)
    })

    socket.connect()

    return () => {
      unsubscribeState()
      unsubscribeMessage()
      socket.close()
      socketRef.current = null
      useSceneStore.getState().setSendTokenMove(null)
    }
  }, [])

  useEffect(() => {
    if (!sceneId || connectionState !== "connected") return
    socketRef.current?.send({ type: "scene", action: "join", sceneId })

    useSceneStore.getState().setSendTokenMove((tokenId, x, y) => {
      socketRef.current?.send({
        type: "token",
        action: "move",
        sceneId,
        tokenId,
        x,
        y,
      })
    })

    return () => {
      socketRef.current?.send({ type: "scene", action: "leave", sceneId })
    }
  }, [sceneId, connectionState])

  return { connectionState }
}

function wsBaseUrl() {
  const protocol = window.location.protocol === "https:" ? "wss:" : "ws:"
  return `${protocol}//${window.location.host}`
}
