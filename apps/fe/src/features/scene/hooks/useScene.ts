import { useQuery, useQueryClient } from "@tanstack/react-query"

const fetchScene = async (gameId: string, sceneId: string) => {
  const res = await fetch(`/api/games/${gameId}/scenes${sceneId}`)
  console.log(res)
}

export const useScene = (gameId: string, sceneId: string) => {
  const queryClient = useQueryClient()

  const sceneQuery = useQuery({
    queryKey: ["scene", gameId, sceneId],
    queryFn: () => fetchScene(gameId, sceneId),
  })

  return {
    scenes: sceneQuery.data ?? [],
    isLoading: sceneQuery.isLoading,
    isError: sceneQuery.isError,
  }
}
