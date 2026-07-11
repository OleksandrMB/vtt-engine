import {
  Users,
  Grid3X3,
  MoreHorizontal,
  Copy,
  Pencil,
  Trash2,
} from "lucide-react"
import { useNavigate } from "@tanstack/react-router"
import { formatLastPlayed } from "../utils/index"

import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

import type { GameWithStats } from "@vtt/shared"
import { useState } from "react"

type GameListCardProps = {
  game: GameWithStats
  onRename?: () => void
  onDuplicate?: () => void
  onDelete?: () => void
}
export const GameListCard = ({
  game,
  onRename,
  onDuplicate,
  onDelete,
}: GameListCardProps) => {
  const navigate = useNavigate()
  const [imgError, setImgError] = useState(false)

  const openGame = () =>
    navigate({ to: "/campaigns/$campId/scenes", params: { campId: game.id } })

  const openNextTick = (callback?: () => void) => () => {
    setTimeout(() => callback?.(), 0)
  }

  return (
    <div
      onClick={openGame}
      role="button"
      tabIndex={0}
      aria-label={`Open campaign: ${game.name}`}
      onKeyDown={(e) => e.key === "Enter" && openGame()}
      className="group flex min-h-15 w-full cursor-pointer items-center gap-3 rounded-xl border border-white/12 bg-white/4 px-3 py-2.5 transition-all hover:border-white/22 hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-white/40"
    >
      <img
        src={
          imgError || !game.imageUrl
            ? "/assets/scene-card-fallback.png"
            : game.imageUrl
        }
        alt={game.name}
        onError={() => setImgError(true)}
        className="h-10.5 w-14 shrink-0 rounded-md object-cover sm:h-12 sm:w-16"
      />

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[13px] leading-snug font-semibold text-white/90">
          {game.name}
        </h3>

        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] leading-none text-white/45">
          <span className="flex items-center gap-1">
            <Users className="size-3" aria-hidden />
            {game.playerCount} players
          </span>

          <span className="flex items-center gap-1">
            <Grid3X3 className="size-3" aria-hidden />
            {game.sceneCount} scenes
          </span>

          <span className="hidden sm:inline">
            Last played {formatLastPlayed(game.lastPlayed)} ago
          </span>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger
          aria-label="Campaign options"
          className="flex size-8 shrink-0 items-center justify-center rounded-lg border-0 bg-transparent text-white/50 transition hover:bg-white/10 hover:text-white/90 focus-visible:outline focus-visible:outline-white/40 data-popup-open:bg-white/10 data-popup-open:text-white/90"
          onClick={(e) => e.stopPropagation()}
        >
          <MoreHorizontal className="size-4" />
          <span className="sr-only">More options</span>
        </DropdownMenuTrigger>

        <DropdownMenuPortal>
          <DropdownMenuContent
            align="end"
            sideOffset={6}
            onClick={(e) => e.stopPropagation()}
            className="z-50 min-w-44 overflow-hidden rounded-xl border border-white/12 bg-[#0f0f12]/95 p-1 shadow-2xl shadow-black/60 backdrop-blur-xl data-open:animate-in data-open:fade-in-0 data-open:zoom-in-95 data-closed:animate-out data-closed:fade-out-0 data-closed:zoom-out-95"
          >
            <DropdownMenuItem
              onClick={openNextTick(onRename)}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-white/80 transition-colors outline-none data-highlighted:bg-white/8 data-highlighted:text-white"
            >
              <Pencil className="size-3.5 text-white/50" />
              Rename
            </DropdownMenuItem>

            <DropdownMenuItem
              onClick={onDuplicate}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-white/80 transition-colors outline-none data-highlighted:bg-white/8 data-highlighted:text-white"
            >
              <Copy className="size-3.5 text-white/50" />
              Duplicate
            </DropdownMenuItem>

            <DropdownMenuSeparator className="my-1 h-px bg-white/10" />

            <DropdownMenuItem
              onClick={openNextTick(onDelete)}
              className="flex cursor-pointer items-center gap-2.5 rounded-lg px-3 py-2 text-[13px] text-red-400 transition-colors outline-none data-highlighted:bg-red-500/10 data-highlighted:text-red-300"
            >
              <Trash2 className="size-3.5" />
              Delete
            </DropdownMenuItem>
          </DropdownMenuContent>
        </DropdownMenuPortal>
      </DropdownMenu>
    </div>
  )
}
