import { useState } from "react"
import {
  ImageOff,
  Users,
  Grid3X3,
  Maximize,
  MoreHorizontal,
} from "lucide-react"
import type { SceneSummary } from "@vtt/shared"

type SceneCardProps = {
  scene: SceneSummary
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

export const SceneCard = ({ scene }: SceneCardProps) => {
  const [imgError, setImgError] = useState(false)
  const { width, height, gridSize, tokenCount, gridCols, gridRows } =
    deriveSceneMetrics(scene)

  return (
    <div className="group relative flex h-[340px] cursor-pointer flex-col overflow-hidden rounded-xl border border-white/5 bg-[#09090b] shadow-lg transition-all duration-500 hover:border-white/15 hover:shadow-2xl hover:shadow-black/50">
      <SceneBackground
        url={scene.backgroundUrl}
        name={scene.name}
        hasError={imgError}
        onError={() => setImgError(true)}
      />
      <SceneActionsMenu />
      <SceneFooter
        name={scene.name}
        width={width}
        height={height}
        tokenCount={tokenCount}
        gridCols={gridCols}
        gridRows={gridRows}
        gridSize={gridSize}
      />
    </div>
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
      <div className="flex h-full w-full flex-col items-center justify-center bg-white/5">
        <ImageOff className="size-10 text-white/20" />
      </div>
    ) : (
      <img
        src={url}
        alt={name}
        onError={onError}
        className="absolute inset-0 h-full w-full object-cover transition-transform duration-[1500ms] ease-out group-hover:scale-105"
      />
    )}
  </div>
)

const SceneActionsMenu = () => (
  <div className="absolute top-4 right-4 z-20">
    <button
      className="flex size-9 items-center justify-center rounded-lg bg-black/30 text-white/70 backdrop-blur-md transition-all duration-300 hover:bg-black/60 hover:text-white"
      onClick={(e) => e.stopPropagation()}
    >
      <MoreHorizontal className="size-5" />
      <span className="sr-only">More options</span>
    </button>
  </div>
)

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
    <div className="absolute inset-0 -z-10 bg-gradient-to-t from-black/90 to-transparent" />

    <div className="px-5 pt-24 pb-4">
      <h2 className="truncate font-serif text-[1.4rem] font-bold tracking-tight text-white sm:text-[1.5rem]">
        {name}
      </h2>
      <div className="mt-1 flex items-center gap-2 text-[13px] text-white/50">
        <span>Adventure</span>
        <span className="size-1 rounded-full bg-white/30" />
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
  <div className="relative flex items-center justify-between gap-2 px-5 py-6">
    <div className="absolute top-0 left-0 z-0 h-full w-full bg-blend-saturation backdrop-blur-xs" />
    <div className="z-10 flex w-1/3 flex-col items-start gap-0.5">
      <div className="flex items-center gap-2 font-semibold text-white">
        <Users className="size-[16px] text-white/50" />
        <span className="text-sm">{tokenCount}</span>
      </div>
      <span className="text-[11px] text-white/40">Players</span>
    </div>

    <div className="z-10 h-6 w-px bg-white/10" />

    <div className="z-10 flex w-1/3 flex-col items-center gap-0.5">
      <div className="flex items-center gap-2 font-semibold text-white">
        <Grid3X3 className="size-[16px] text-white/50" />
        <span className="text-sm">
          {gridCols}×{gridRows}
        </span>
      </div>
      <span className="text-[11px] text-white/40">Grid</span>
    </div>

    <div className="z-10 h-6 w-px bg-white/10" />

    <div className="z-10 flex w-1/3 flex-col items-end gap-0.5">
      <div className="flex items-center gap-2 font-semibold text-white">
        <Maximize className="size-[16px] text-white/50" />
        <span className="text-sm">{gridSize}px</span>
      </div>
      <span className="text-[11px] text-white/40">Scale</span>
    </div>
  </div>
)
