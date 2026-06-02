import SceneList from "@/components/SceneList"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/scenes/")({
  component: ScenePage,
})

export function ScenePage() {
    return <SceneList />
}
