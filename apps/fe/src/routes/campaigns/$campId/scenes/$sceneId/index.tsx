import Scene from "@/features/scene/components/Scene"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/campaigns/$campId/scenes/$sceneId/")({
  component: ScenePage,
})

export function ScenePage() {
  const { campId, sceneId } = Route.useParams()

  return <Scene campId={campId} sceneId={sceneId} />
}
