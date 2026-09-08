import { fetchWithAuth } from "@/lib/api"
import { SceneActiveSchema } from "@vtt/shared"
import z from "zod"

export const fetchScene = (gameId: string, sceneId: string) =>
  fetchWithAuth(
    `/api/games/${gameId}/scenes/${sceneId}`,
    z.object({ success: z.boolean(), data: SceneActiveSchema })
  ).then((res) => res.data)
