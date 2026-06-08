import type { CreateScenePayload } from "@vtt/shared"

export type CreateSceneDialogProps = {
  onCreate: (scene: CreateScenePayload) => void
}
