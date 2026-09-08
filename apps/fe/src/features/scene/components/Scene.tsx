import { Button } from "@/components/ui/button"
import { useSceneStore } from "@/features/scene/store"
import { SceneCanvas } from "./SceneCanvas"
import { SceneBackground } from "./SceneBackground"
import { SceneGrid } from "./SceneGrid"
import { TokenLayer } from "./TokenLayer"
import { useScene } from "../hooks/useScene"

import { useGameSocket } from "../hooks/useGameSocket"
import { useEffect, useRef } from "react"
import { useQueryClient } from "@tanstack/react-query"

export default function Scene({
  campId,
  sceneId,
}: {
  campId: string
  sceneId: string
}) {
  useScene(campId, sceneId)
  const { connectionState } = useGameSocket(sceneId)
  const queryClient = useQueryClient()
  const wasDisconnected = useRef(false)

  const mode = useSceneStore((s) => s.settings.mode)
  const updateSettings = useSceneStore((s) => s.updateSettings)

  useEffect(() => {
    if (connectionState === "reconnecting" || connectionState === "failed") {
      wasDisconnected.current = true
    }
    if (connectionState === "connected" && wasDisconnected.current) {
      wasDisconnected.current = false
      queryClient.invalidateQueries({ queryKey: ["scene", campId, sceneId] })
    }
  }, [connectionState, campId, sceneId, queryClient])

  return (
    <div className="relative">
      <div className="absolute top-4 left-4 z-10">
        <Button
          onClick={() =>
            updateSettings("mode", mode === "free" ? "grid" : "free")
          }
        >
          Toggle {mode === "grid" ? "Free" : "Grid"}
        </Button>

        {connectionState === "reconnecting" && (
          <div className="absolute top-4 right-10 z-20 rounded-lg bg-yellow-500/90 px-3 py-1.5 text-xs font-medium text-black">
            Reconnecting…
          </div>
        )}
        {connectionState === "failed" && (
          <div className="absolute top-4 right-10 z-20 rounded-lg bg-red-500/90 px-3 py-1.5 text-xs font-medium text-white">
            Connection lost — refresh to reconnect
          </div>
        )}
      </div>

      <SceneCanvas>
        <SceneGrid />
        <SceneBackground />
        <TokenLayer />
      </SceneCanvas>
    </div>
  )
}
