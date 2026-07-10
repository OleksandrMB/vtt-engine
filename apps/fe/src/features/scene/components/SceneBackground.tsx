import { useSceneStore } from "@/features/scene/store"

export function SceneBackground() {
  const scene = useSceneStore((s) => s.scene)
  if (!scene) return null

  return (
    <img
      src={scene.backgroundUrl}
      alt="scene-bg"
      draggable={false}
      className="pointer-events-none absolute top-0 left-0 max-w-none select-none"
      style={{ width: scene.dimensions.width, height: scene.dimensions.height }}
    />
  )
}
