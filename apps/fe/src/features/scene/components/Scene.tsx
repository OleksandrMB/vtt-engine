import { Button } from "@/components/ui/button"
import { useSceneStore } from "@/features/scene/store"
import { SceneCanvas } from "./SceneCanvas"
import { SceneBackground } from "./SceneBackground"
import { SceneGrid } from "./SceneGrid"
import { TokenLayer } from "./TokenLayer"
import { useScene } from "../hooks/useScene"

import { useGameSocket } from "../hooks/useGameSocket"

export default function Scene({
  campId,
  sceneId,
}: {
  campId: string
  sceneId: string
}) {
  useScene(campId, sceneId)
  const {} = useGameSocket(sceneId)
  const mode = useSceneStore((s) => s.settings.mode)
  const updateSettings = useSceneStore((s) => s.updateSettings)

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
      </div>

      <SceneCanvas>
        <SceneGrid />
        <SceneBackground />
        <TokenLayer />
      </SceneCanvas>
    </div>
  )
}
