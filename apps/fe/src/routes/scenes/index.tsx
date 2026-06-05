import SceneList from "@/features/scene-list/SceneList"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/scenes/")({
  component: ScenePage,
})

export function ScenePage() {
  return <SceneList />
}
