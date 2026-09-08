import { z } from "zod"
import { TokenSchema } from "@vtt/shared"
import { fetchWithAuth } from "@/lib/api"

export const patchTokenPosition = (
  sceneId: string,
  tokenId: string,
  pos: { x: number; y: number }
) =>
  fetchWithAuth(
    `/api/scenes/${sceneId}/tokens/${tokenId}`,
    z.object({ success: z.boolean(), token: TokenSchema }),
    {
      method: "PATCH",
      body: JSON.stringify(pos),
    }
  ).then((res) => res.token)
