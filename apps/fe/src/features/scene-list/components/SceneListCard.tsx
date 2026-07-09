import { Users, Grid3X3, MoreHorizontal } from "lucide-react"
import type { SceneSummary } from "@vtt/shared"
import { Link, useParams } from "@tanstack/react-router"

type SceneListCardProps = {
  scene: SceneSummary
  onClick?: () => void
}

export const SceneListCard = ({ scene, onClick }: SceneListCardProps) => {
  const { campId } = useParams({ strict: false })

  const width = scene.dimensions?.width ?? 0
  const height = scene.dimensions?.height ?? 0
  const tokenCount = scene.tokenCount ?? 0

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
      onClick={onClick}
      onKeyDown={(e) => e.key === "Enter" && onClick?.()}
      className="group flex min-h-15 w-full cursor-pointer items-center gap-3 rounded-xl border border-white/12 bg-white/4 px-3 py-2.5 transition-all hover:border-white/22 hover:bg-white/[0.07] focus-visible:outline focus-visible:outline-white/40"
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
            <Users className="size-3" aria-hidden />
            {tokenCount}
          </span>

          <span className="hidden items-center gap-1 sm:flex">
            <Grid3X3 className="size-3" aria-hidden />
            {scene.gridSize ?? 50}px
          </span>
        </div>
      </div>

      <button
        type="button"
        aria-label="Scene options"
        className="flex size-8 shrink-0 items-center justify-center rounded-lg border-0 bg-transparent text-white/50 transition hover:bg-white/10 hover:text-white/90 focus-visible:outline focus-visible:outline-white/40"
        onClick={(e) => e.stopPropagation()}
      >
        <MoreHorizontal className="size-4" />
      </button>
    </Link>
  )
}
