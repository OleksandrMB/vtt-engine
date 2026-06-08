import { z } from "zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  SceneSummarySchema,
  type CreateScenePayload,
  type SceneSummary,
} from "@vtt/shared"

const fetchScenes = async (gameId: string): Promise<SceneSummary[]> => {
  const res = await fetch(`http://localhost:3000/api/games/${gameId}/scenes`)
  if (!res.ok) throw new Error("Network response was not ok")

  const json = await res.json()

  const parsed = z
    .object({ success: z.boolean(), scenes: z.array(SceneSummarySchema) })
    .safeParse(json)

  if (!parsed.success) {
    console.error("Data validation failed:", z.treeifyError(parsed.error))
    throw new Error("Invalid data format received from the server")
  }

  return parsed.data.scenes
}

const createScene = async (payload: CreateScenePayload): Promise<void> => {
  const res = await fetch("http://localhost:3000/api/scene", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error("Failed to create scene")
}

export const useScenes = (gameId: string) => {
  const queryClient = useQueryClient()

  const scenesQuery = useQuery({
    queryKey: ["scenes", gameId],
    queryFn: () => fetchScenes(gameId),
  })

  const createSceneMutation = useMutation({
    mutationFn: createScene,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scenes", gameId] })
    },
  })

  return {
    scenes: scenesQuery.data ?? [],
    isLoading: scenesQuery.isLoading,
    isError: scenesQuery.isError,
    createScene: createSceneMutation.mutate,
  }
}
