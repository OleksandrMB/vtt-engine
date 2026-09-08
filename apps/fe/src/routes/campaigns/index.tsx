import GameList from "@/features/games/GameList"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/campaigns/")({
  component: RouteComponent,
})

export function RouteComponent() {
  return <GameList />
}
