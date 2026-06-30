import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import type { GameWithStats, CreateGamePayload } from "@vtt/shared"

export const useGames = () => {
  const queryClient = useQueryClient()

  const fetchGames = async (): Promise<GameWithStats[]> => {
    const res = await fetch("/api/games")
    if (!res.ok) throw new Error("Failed to fetch games")
    const json = await res.json()
    return json.games
  }

  const {
    data: games,
    isLoading,
    isError,
  } = useQuery({
    queryKey: ["games"],
    queryFn: fetchGames,
  })

  const createGameMutation = useMutation({
    mutationFn: async (newGameData: CreateGamePayload) => {
      const res = await fetch("/api/game", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newGameData),
      })
      if (!res.ok) throw new Error("Failed to create game")
      return res.json()
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["games"] })
    },
  })

  return {
    games: games || [],
    isLoading,
    isError,
    createGame: createGameMutation.mutateAsync,
    isCreating: createGameMutation.isPending,
    createError: createGameMutation.isError,
  }
}
