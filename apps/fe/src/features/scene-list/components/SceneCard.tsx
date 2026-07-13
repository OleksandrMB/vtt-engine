import { useState } from "react"
import {
  Users,
  Grid3X3,
  Maximize,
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

type SceneCardProps = {
  scene: SceneSummary
  onRename?: () => void
  onDuplicate?: () => void
  onDelete?: () => void
}

const deriveSceneMetrics = (scene: SceneSummary) => {
  const width = scene.dimensions?.width ?? 0
  const height = scene.dimensions?.height ?? 0
  const gridSize = scene.gridSize && scene.gridSize > 0 ? scene.gridSize : 50
  const tokenCount = scene.tokenCount ?? 0
  const gridCols = Math.round(width / gridSize) || 0
  const gridRows = Math.round(height / gridSize) || 0

  return { width, height, gridSize, tokenCount, gridCols, gridRows }
}

export const SceneCard = ({
  scene,
  onRename,
  onDuplicate,
  onDelete,
}: SceneCardProps) => {
  const [imgError, setImgError] = useState(false)
  const { width, height, gridSize, tokenCount, gridCols, gridRows } =
    deriveSceneMetrics(scene)

  const { campId } = useParams({ strict: false })

  return (
    <Link
      to="/campaigns/$campId/scenes/$sceneId"
      params={{
        campId: campId as string,
        sceneId: scene.id,
      }}
      className="group relative flex h-85 cursor-pointer flex-col overflow-hidden rounded-xl border border-white/6 bg-[#09090b] shadow-lg transition-all duration-500 hover:-translate-y-1 hover:border-white/12 hover:shadow-2xl hover:shadow-black/60"
    >
      <SceneBackground
        url={scene.backgroundUrl}
        name={scene.name}
        hasError={imgError}
        onError={() => setImgError(true)}
      />
      <SceneActionsMenu
        sceneName={scene.name}
        onRename={onRename}
        onDuplicate={onDuplicate}
        onDelete={onDelete}
      />
      <SceneFooter
        name={scene.name}
        width={width}
        height={height}
        tokenCount={tokenCount}
        gridCols={gridCols}
        gridRows={gridRows}
        gridSize={gridSize}
      />
    </Link>
  )
}

type SceneBackgroundProps = {
  url?: string | null
  name: string
  hasError: boolean
  onError: () => void
}

const SceneBackground = ({
  url,
  name,
  hasError,
  onError,
}: SceneBackgroundProps) => (
  <div className="absolute inset-0 bg-[#09090b]">
    {hasError || !url ? (
      <img
        src={"/assets/scene-card-fallback.png"}
        alt={name}
        onError={onError}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-1500 ease-out group-hover:scale-105"
      />
    ) : (
      <img
        src={url}
        alt={name}
        onError={onError}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-1500 ease-out group-hover:scale-105"
      />
    )}
  </div>
)

type SceneActionsMenuProps = {
  sceneName: string
  onRename?: () => void
  onDuplicate?: () => void
  onDelete?: () => void
}

const SceneActionsMenu = ({
  onRename,
  onDuplicate,
  onDelete,
}: SceneActionsMenuProps) => {
  const openNextTick = (callback?: () => void) => () => {
    setTimeout(() => callback?.(), 0)
  }

  return (
    <div className="absolute top-3.5 right-3.5 z-20">
      <DropdownMenu>
        <DropdownMenuTrigger
          className="flex size-8.5 items-center justify-center rounded-[10px] border border-white/12 bg-white/[0.07] text-white/70 backdrop-blur-xl transition-all duration-200 hover:bg-white/[0.14] hover:text-white data-popup-open:bg-white/[0.14] data-popup-open:text-white"
          onClick={(e) => {
            e.preventDefault()
            e.stopPropagation()
          }}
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

type SceneFooterProps = {
  name: string
  width: number
  height: number
  tokenCount: number
  gridCols: number
  gridRows: number
  gridSize: number
}

const SceneFooter = ({
  name,
  width,
  height,
  tokenCount,
  gridCols,
  gridRows,
  gridSize,
}: SceneFooterProps) => (
  <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col">
    <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/70 to-transparent" />

    <div className="px-4 pt-20 pb-2.5">
      <h2 className="truncate font-serif text-[1.35rem] font-bold tracking-tight text-white drop-shadow">
        {name}
      </h2>
      <div className="mt-1 flex items-center gap-1.5 text-[12px] text-white/45">
        <span>Adventure</span>
        <span className="size-0.75 rounded-full bg-white/30" />
        <span>
          {width} × {height} px
        </span>
      </div>
    </div>

    <SceneStats
      tokenCount={tokenCount}
      gridCols={gridCols}
      gridRows={gridRows}
      gridSize={gridSize}
    />
  </div>
)

type SceneStatsProps = {
  tokenCount: number
  gridCols: number
  gridRows: number
  gridSize: number
}

const SceneStats = ({
  tokenCount,
  gridCols,
  gridRows,
  gridSize,
}: SceneStatsProps) => (
  <div className="mx-4 mb-4 flex items-center rounded-xl border border-white/12 bg-white/[0.07] backdrop-blur-xl">
    <div className="flex flex-1 flex-col items-center gap-0.5 py-2.5">
      <div className="flex items-center gap-1.5 font-semibold text-white">
        <Users className="size-3.5 text-white/50" />
        <span className="text-[13px]">{tokenCount}</span>
      </div>
      <span className="text-[10px] tracking-widest text-white/35 uppercase">
        Tokens
      </span>
    </div>

    <div className="h-6 w-px bg-white/10" />

    <div className="flex flex-1 flex-col items-center gap-0.5 py-2.5">
      <div className="flex items-center gap-1.5 font-semibold text-white">
        <Grid3X3 className="size-3.5 text-white/50" />
        <span className="text-[13px]">
          {gridCols}×{gridRows}
        </span>
      </div>
      <span className="text-[10px] tracking-widest text-white/35 uppercase">
        Grid
      </span>
    </div>

    <div className="h-6 w-px bg-white/10" />

    <div className="flex flex-1 flex-col items-center gap-0.5 py-2.5">
      <div className="flex items-center gap-1.5 font-semibold text-white">
        <Maximize className="size-3.5 text-white/50" />
        <span className="text-[13px]">{gridSize}px</span>
      </div>
      <span className="text-[10px] tracking-widest text-white/35 uppercase">
        Scale
      </span>
    </div>
  </div>
)
