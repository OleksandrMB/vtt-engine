import { useSceneStore } from "@/features/scene/store"
import clsx from "clsx"

export function SceneGrid() {
  const scene = useSceneStore((s) => s.scene)
  const mode = useSceneStore((s) => s.settings.mode)
  if (!scene || mode !== "grid") return null

  const { width, height } = scene.dimensions
  const { x: offsetX, y: offsetY } = scene.gridOffset

  return (
    <div
      className={clsx(
        "pointer-events-none absolute top-0 left-0",
        "[--grid-color:rgba(0,0,0,0.2)]",
        "dark:[--grid-color:rgba(255,255,255,0.15)]"
      )}
      style={{
        width,
        height,
        backgroundImage: `
          linear-gradient(to right, var(--grid-color) 1px, transparent 1px),
          linear-gradient(to bottom, var(--grid-color) 1px, transparent 1px)
        `,
        backgroundSize: `${scene.gridSize}px ${scene.gridSize}px`,
        backgroundPosition: `${offsetX}px ${offsetY}px`,
      }}
    />
  )
}
