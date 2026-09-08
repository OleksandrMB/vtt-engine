import { useSceneStore } from "@/features/scene/store"
import clsx from "clsx"

export function SceneGrid() {
  const scene = useSceneStore((s) => s.scene)
  const mode = useSceneStore((s) => s.settings.mode)

  const zoom = useSceneStore((s) => s.camera.zoom)

  if (!scene || mode !== "grid") return null

  const { width, height } = scene.dimensions
  const { x: offsetX, y: offsetY } = scene.gridOffset

  const lineThickness = Math.max(1, 1 / zoom)

  return (
    <div
      className={clsx(
        "pointer-events-none absolute top-0 left-0 z-10",
        "[--grid-color:rgba(0,0,0,0.2)]",
        "dark:[--grid-color:rgba(255,255,255,0.15)]"
      )}
      style={{
        width: `${width}px`,
        height: `${height}px`,
        backgroundImage: `
          linear-gradient(to right, var(--grid-color) ${lineThickness}px, transparent ${lineThickness}px),
          linear-gradient(to bottom, var(--grid-color) ${lineThickness}px, transparent ${lineThickness}px)
        `,
        backgroundSize: `${scene.gridSize}px ${scene.gridSize}px`,
        backgroundPosition: `${offsetX}px ${offsetY}px`,
      }}
    />
  )
}
