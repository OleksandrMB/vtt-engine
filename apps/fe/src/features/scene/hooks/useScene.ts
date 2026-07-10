import { useQuery } from "@tanstack/react-query"
import { SceneActiveSchema } from "@vtt/shared"
import z from "zod"
import { useSceneStore } from "../store"
import { currentUserQueryOptions } from "@/features/auth/hooks/useCurrentUser"
import { useEffect } from "react"
import { fetchWithAuth } from "@/lib/api"

const fetchScene = (gameId: string, sceneId: string) =>
  fetchWithAuth(
    `/api/games/${gameId}/scenes/${sceneId}`,
    z.object({ success: z.boolean(), data: SceneActiveSchema })
  ).then((res) => res.data)

export const useScene = (campId: string, sceneId: string) => {
  const { data: user } = useQuery(currentUserQueryOptions)

  const sceneQuery = useQuery({
    queryKey: ["scene", campId, sceneId],
    queryFn: () => fetchScene(campId, sceneId),
    staleTime: Infinity,
  })

  const data = sceneQuery.data ?? null

  const currentZustandSceneId = useSceneStore((s) => s.scene?.id)

  useEffect(() => {
    if (data && user && data.scene.id !== currentZustandSceneId) {
      useSceneStore.getState().initializeScene({
        scene: data.scene,
        currentUserId: user.id,
        isGM: data.isGM,
      })
    }
  }, [data, user, currentZustandSceneId])

  useEffect(() => {
    return () => {
      useSceneStore.getState().resetScene()
    }
  }, [])

  return {
    scene: data?.scene,
    isLoading: sceneQuery.isLoading,
    isError: sceneQuery.isError,
    error: sceneQuery.error,
  }
}
