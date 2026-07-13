import { useState } from "react"
import type { GameWithStats } from "@vtt/shared"
import { GameCard } from "./GameCard"
import { GameListCard } from "./GameListCard"
import { RenameDialog, DeleteDialog } from "./ActionDialogs"

type GameCardItemProps = {
  game: GameWithStats
  viewMode: "grid" | "list"
}

export const GameCardItem = ({ game, viewMode }: GameCardItemProps) => {
  const [renameOpen, setRenameOpen] = useState(false)
  const [deleteOpen, setDeleteOpen] = useState(false)

  const Card = viewMode === "grid" ? GameCard : GameListCard

  return (
    <>
      <Card
        game={game}
        onRename={() => setRenameOpen(true)}
        onDuplicate={() => console.log("duplicated")}
        onDelete={() => setDeleteOpen(true)}
      />

      <RenameDialog
        open={renameOpen}
        onOpenChange={setRenameOpen}
        initialValue={game.name}
        onRename={() => console.log("new campaign")}
      />

      <DeleteDialog
        open={deleteOpen}
        onOpenChange={setDeleteOpen}
        gameName={game.name}
        onDelete={() => console.log("deleted")}
      />
    </>
  )
}
