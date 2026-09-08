import { createFileRoute } from "@tanstack/react-router"
import SceneList from "@/features/scene-list/SceneList"

export const Route = createFileRoute("/campaigns/$campId/scenes/")({
  component: ScenePage,
})

export function ScenePage() {
  const { campId } = Route.useParams()

  return <SceneList campId={campId} />
}
