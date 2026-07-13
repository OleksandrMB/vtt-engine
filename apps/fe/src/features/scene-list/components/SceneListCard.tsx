import {
  Users,
  Grid3X3,
  MoreHorizontal,
  Pencil,
  Copy,
  Trash2,
} from "lucide-react"
import type { SceneSummary } from "@vtt/shared"
import { Link, useParams } from "@tanstack/react-router"
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuPortal,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu"

type SceneListCardProps = {
  scene: SceneSummary
  onRename?: () => void
  onDuplicate?: () => void
  onDelete?: () => void
}

export const SceneListCard = ({
  scene,
  onRename,
  onDuplicate,
  onDelete,
}: SceneListCardProps) => {
  const { campId } = useParams({ strict: false })

  const width = scene.dimensions?.width ?? 0
  const height = scene.dimensions?.height ?? 0
  const tokenCount = scene.tokenCount ?? 0

  const openNextTick = (callback?: () => void) => () => {
    setTimeout(() => callback?.(), 0)
  }

  return (
    <Link
      to="/campaigns/$campId/scenes/$sceneId"
      params={{
        campId: campId as string,
        sceneId: scene.id,
      }}
      role="button"
      tabIndex={0}
      aria-label={`Open scene: ${scene.name}`}
      className="group flex min-h-15 w-full items-center gap-3 rounded-xl border border-white/12 bg-white/4 px-3 py-2.5 transition-all hover:border-white/22 hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-white/40"
    >
      <img
        src={scene.backgroundUrl || "/assets/scene-card-fallback.png"}
        alt={scene.name}
        className="h-10.5 w-14 shrink-0 rounded-md object-cover sm:h-12 sm:w-16"
      />

      <div className="min-w-0 flex-1">
        <h3 className="truncate text-[13px] leading-snug font-semibold text-white/90">
          {scene.name}
        </h3>

        <div className="mt-1 flex flex-wrap items-center gap-x-2.5 gap-y-1 text-[11px] leading-none text-white/45">
          <span>
            {width} × {height}
          </span>

          <span className="flex items-center gap-1">
            <Users className="size-3" />
            {tokenCount}
          </span>

          <span className="hidden items-center gap-1 sm:flex">
            <Grid3X3 className="size-3" />
            {scene.gridSize ?? 50}px
          </span>
        </div>
      </div>

      <DropdownMenu>
        <DropdownMenuTrigger
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
          }}
        >
          <button
            type="button"
            aria-label="Scene options"
            className="flex size-8 shrink-0 items-center justify-center rounded-lg border-0 bg-transparent text-white/50 transition hover:bg-white/10 hover:text-white/90 focus-visible:outline focus-visible:outline-white/40"
          >
            <MoreHorizontal className="size-4" />
          </button>
        </DropdownMenuTrigger>

        <DropdownMenuPortal>
          <DropdownMenuContent
            align="end"
            sideOffset={6}
            onClick={(e) => e.stopPropagation()}
            className="z-50 min-w-44 overflow-hidden rounded-xl border border-white/12 bg-[#0f0f12]/95 p-1 shadow-2xl shadow-black/60 backdrop-blur-xl"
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
    </Link>
  )
}
