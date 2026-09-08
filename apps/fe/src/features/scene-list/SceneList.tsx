import { useEffect, useState } from "react"
import { Plus } from "lucide-react"
import CreateSceneDialog from "./components/CreateSceneDialog"
import { useScenes } from "./hooks/useScenes"
import {
  SceneEmptyState,
  SceneErrorState,
  SceneSkeleton,
} from "./components/SceneStates"
import { SceneToolbar } from "@/components/ui/SceneToolbar"
import { useViewMode } from "@/hooks/useViewMode"
import { CollectionView, type ViewMode } from "@/components/ui/CollectionView"
import { SceneCardItem } from "./components/SceneCardItem"

const FLOATING_BUTTON_SCROLL_THRESHOLD = 200

const SceneList = ({ campId }: { campId: string }) => {
  const [showFloatingButton, setShowFloatingButton] = useState(false)
  const { scenes, isLoading, isError } = useScenes(campId)

  const [searchQuery, setSearchQuery] = useState("")

  const { viewMode, setViewMode } = useViewMode("scenes-view-mode")

  const filteredScenes = scenes.filter((s) =>
    s.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  useEffect(() => {
    const handleScroll = () =>
      setShowFloatingButton(window.scrollY > FLOATING_BUTTON_SCROLL_THRESHOLD)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <div className="px-4 py-8 pb-32 sm:px-6 lg:px-8">
      <SceneHeroBanner sceneCount={12} activeCount={4} playerCount={6} />

      <div className="mb-8">
        <SceneToolbar onSearch={setSearchQuery} onViewChange={setViewMode} />
      </div>
      <SceneGrid
        viewMode={viewMode}
        scenes={filteredScenes}
        isLoading={isLoading}
        isError={isError}
      />
      <CreateSceneDialog campId={campId} isVisible={showFloatingButton} />
    </div>
  )
}

type SceneHeroBannerProps = {
  sceneCount: number
  activeCount: number
  playerCount: number
}

const SceneHeroBanner = ({
  sceneCount,
  activeCount,
  playerCount,
}: SceneHeroBannerProps) => {
  const stats = [
    { value: sceneCount, label: "Scenes" },
    { value: activeCount, label: "Active" },
    { value: playerCount, label: "Players" },
  ]

  return (
    <div className="relative mb-8 overflow-hidden rounded-2xl border border-white/6 shadow-xl lg:min-h-70">
      {/* overlays */}
      <div className="absolute inset-0 bg-linear-to-r from-black/50 via-black/10 to-transparent" />
      <div className="absolute inset-0 bg-linear-to-t from-black/25 to-transparent" />

      {/* TEXT BLOCK */}
      <div className="relative z-10 px-6 pt-10 pb-6 lg:absolute lg:bottom-0 lg:left-0 lg:max-w-xl lg:px-10 lg:pb-8">
        <div className="mb-3 flex items-center gap-2">
          <span className="size-1.25 rounded-full bg-primary/80" />
          <span className="text-[11px] font-semibold tracking-widest text-white/40 uppercase">
            Campaign manager
          </span>
        </div>

        <h1 className="font-serif text-4xl font-bold tracking-tight text-white md:text-5xl">
          Campaign Name
        </h1>

        <p className="mt-3 text-[15px] leading-relaxed text-white/50">
          All your worlds, battlemaps, and environments.
          <br />
          Create, manage, and continue your legendary fights and adventures.
        </p>

        <button
          className="mt-6 flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/18"
          onClick={() =>
            document.getElementById("floating-create-btn")?.click()
          }
        >
          <Plus className="size-4" />
          New Scene
        </button>
      </div>

      {/* STATS (FIXED RESPONSIVE) */}
      <div className="relative z-10 mx-6 mb-6 flex w-fit overflow-hidden rounded-xl border border-white/10 bg-white/[0.07] backdrop-blur-xl md:absolute md:right-8 md:bottom-8 md:mx-0 md:mb-0 md:w-auto">
        {stats.map((stat, index) => (
          <div
            key={stat.label}
            className={`flex flex-col items-center gap-0.5 px-6 py-3 ${
              index !== 0 ? "border-l border-white/10" : ""
            }`}
          >
            <span className="text-lg leading-none font-bold text-white">
              {stat.value}
            </span>
            <span className="mt-1 text-[10px] tracking-widest text-white/35 uppercase">
              {stat.label}
            </span>
          </div>
        ))}
      </div>
    </div>
  )
}

type SceneGridProps = {
  scenes: ReturnType<typeof useScenes>["scenes"]
  isLoading: boolean
  isError: boolean
  viewMode: ViewMode
}

const SceneGrid = ({
  scenes,
  isLoading,
  isError,
  viewMode,
}: SceneGridProps) => {
  if (isLoading) {
    return (
      <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
        {Array.from({ length: 6 }).map((_, i) => (
          <SceneSkeleton key={i} />
        ))}
      </div>
    )
  }

  if (isError) return <SceneErrorState />
  if (scenes.length === 0) return <SceneEmptyState />

  return (
    <CollectionView
      items={scenes}
      viewMode={viewMode}
      keyExtractor={(scene) => scene.id}
      renderGridItem={(scene) => (
        <SceneCardItem scene={scene} viewMode="grid" />
      )}
      renderListItem={(scene) => (
        <SceneCardItem scene={scene} viewMode="list" />
      )}
    />
  )
}

export default SceneList
