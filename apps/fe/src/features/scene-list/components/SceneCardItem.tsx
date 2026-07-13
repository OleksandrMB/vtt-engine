import { useState } from "react"
import type { SceneSummary } from "@vtt/shared"
import { SceneCard } from "./SceneCard"
import { SceneListCard } from "./SceneListCard"
import { RenameDialog, DeleteDialog } from "./ActionDialogs"

type SceneCardItemProps = {
  scene: SceneSummary
  viewMode: "grid" | "list"
}

export const SceneCardItem = ({ scene, viewMode }: SceneCardItemProps) => {
  const [renameOpen, setRenameOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const Card = viewMode === "grid" ? SceneCard : SceneListCard

  return (
    <>
      <Card
        scene={scene}
        onRename={() => setRenameOpen(true)}
        onDuplicate={() => console.log("duplicated")}
        onDelete={() => setDeleteOpen(true)}
      />

      <RenameDialog
        open={renameOpen}
        onOpenChange={setRenameOpen}
        initialValue={scene.name}
        onRename={() => console.log("new scene")}
      />

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        sceneName={scene.name}
        onDelete={() => console.log("deleted")}
      />
    </>
  )
}
