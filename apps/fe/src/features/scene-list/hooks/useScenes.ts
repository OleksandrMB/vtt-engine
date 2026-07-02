import { z } from "zod"
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query"
import {
  SceneSummarySchema,
  type CreateScenePayload,
  type SceneSummary,
} from "@vtt/shared"

const fetchScenes = async (gameId: string): Promise<SceneSummary[]> => {
  const res = await fetch(`/api/games/${gameId}/scenes`)
  if (!res.ok) throw new Error("Network response was not ok")

  const json = await res.json()
  const parsed = z
    .object({ success: z.boolean(), scenes: z.array(SceneSummarySchema) })
    .safeParse(json)

  if (!parsed.success) {
    console.error("Data validation failed:", parsed.error)
    throw new Error("Invalid data format received from the server")
  }

  return parsed.data.scenes
}

const createScene = async (payload: CreateScenePayload): Promise<void> => {
  const res = await fetch("/api/scene", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  })
  if (!res.ok) throw new Error("Failed to create scene")
}

const createSceneWithMap = async ({
  payload,
  file,
}: {
  payload: Omit<CreateScenePayload, "backgroundUrl">
  file: File
}): Promise<void> => {
  const formData = new FormData()
  formData.append("file", file)

  const uploadRes = await fetch("/api/upload", {
    method: "POST",
    body: formData,
  })
  if (!uploadRes.ok) throw new Error("Failed to upload map image")

  const uploadData = await uploadRes.json()

  const sceneRes = await fetch("/api/scene", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({
      ...payload,
      backgroundUrl: uploadData.url,
    }),
  })
  if (!sceneRes.ok) throw new Error("Failed to create scene")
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

  const createSceneWithMapMutation = useMutation({
    mutationFn: createSceneWithMap,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["scenes", gameId] })
    },
  })

  return {
    scenes: scenesQuery.data ?? [],
    isLoading: scenesQuery.isLoading,
    isError: scenesQuery.isError,
    createScene: createSceneMutation.mutate,
    createSceneWithMap: createSceneWithMapMutation.mutateAsync,
    isUploading: createSceneWithMapMutation.isPending,
  }
}
