import { useEffect, useState } from "react"
import { Plus } from "lucide-react"

import { Button } from "@/components/ui/button"
import CreateSceneDialog from "./components/CreateSceneDialog"
import { useScenes } from "./hooks/useScenes"
import {
  SceneEmptyState,
  SceneErrorState,
  SceneSkeleton,
} from "./components/SceneStates"
import { SceneCard } from "./components/SceneCard"
import { SceneToolbar } from "@/components/ui/SceneToolbar"

const GAME_ID = "game-1"
const FLOATING_BUTTON_SCROLL_THRESHOLD = 200

const SceneList = () => {
  const [showFloatingButton, setShowFloatingButton] = useState(false)
  const { scenes, isLoading, isError, createScene } = useScenes(GAME_ID)

  const [searchQuery, setSearchQuery] = useState("")

  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")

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
        <SceneToolbar
          onSearch={(query) => setSearchQuery(query)}
          onViewChange={(mode) => setViewMode(mode)}
        />
      </div>
      <SceneGrid scenes={scenes} isLoading={isLoading} isError={isError} />
      <CreateSceneDialog
        onCreate={createScene}
        isVisible={showFloatingButton}
      />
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
}: SceneHeroBannerProps) => (
  <div className="relative mb-8 min-h-[280px] overflow-hidden rounded-2xl border border-white/[0.06] shadow-xl">
    {/* Background image */}

    {/* Left vignette — just enough for text legibility */}
    <div className="absolute inset-0 bg-gradient-to-r from-black/50 via-black/10 to-transparent" />

    {/* Bottom fade — anchors the chips and button */}
    <div className="absolute inset-0 bg-gradient-to-t from-black/25 to-transparent" />

    {/* Text content — absolutely positioned bottom-left */}
    <div className="absolute bottom-0 left-0 z-10 max-w-xl px-8 pt-10 pb-8 lg:px-10">
      <div className="mb-3 flex items-center gap-2">
        <span className="size-[5px] rounded-full bg-primary/80" />
        <span className="text-[11px] font-semibold tracking-widest text-white/40 uppercase">
          Campaign manager
        </span>
      </div>

      <h1 className="font-serif text-4xl font-bold tracking-tight text-white md:text-5xl">
        Scenes
      </h1>

      <p className="mt-3 text-[15px] leading-relaxed text-white/50">
        All your worlds, battlemaps, and environments.
        <br />
        Create, manage, and continue your legendary campaigns.
      </p>

      <button
        className="mt-6 flex items-center gap-2 rounded-xl border border-white/15 bg-white/10 px-5 py-2.5 text-sm font-semibold text-white backdrop-blur-md transition-colors hover:bg-white/[0.18]"
        onClick={() => document.getElementById("floating-create-btn")?.click()}
      >
        <Plus className="size-4" />
        New Scene
      </button>
    </div>

    {/* Stats chips — absolutely positioned bottom-right */}
    <div className="absolute right-8 bottom-8 z-10 flex">
      <BannerStatChip value={sceneCount} label="Scenes" position="first" />
      <BannerStatChip value={activeCount} label="Active" position="middle" />
      <BannerStatChip value={playerCount} label="Players" position="last" />
    </div>
  </div>
)

type BannerStatChipProps = {
  value: number
  label: string
  position: "first" | "middle" | "last"
}

const CHIP_RADIUS: Record<BannerStatChipProps["position"], string> = {
  first: "rounded-l-xl",
  middle: "rounded-none",
  last: "rounded-r-xl",
}

const BannerStatChip = ({ value, label, position }: BannerStatChipProps) => (
  <div
    className={`flex flex-col items-center gap-0.5 border border-white/[0.10] bg-white/[0.07] px-6 py-3 backdrop-blur-xl ${CHIP_RADIUS[position]}`}
    style={{ borderLeft: position !== "first" ? "none" : undefined }}
  >
    <span className="text-lg leading-none font-bold text-white">{value}</span>
    <span className="mt-1 text-[10px] tracking-widest text-white/35 uppercase">
      {label}
    </span>
  </div>
)

type SceneGridProps = {
  scenes: ReturnType<typeof useScenes>["scenes"]
  isLoading: boolean
  isError: boolean
}

const SceneGrid = ({ scenes, isLoading, isError }: SceneGridProps) => (
  <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
    {isLoading &&
      Array.from({ length: 6 }).map((_, i) => <SceneSkeleton key={i} />)}
    {isError && <SceneErrorState />}
    {!isLoading && !isError && scenes.length === 0 && <SceneEmptyState />}
    {!isLoading &&
      !isError &&
      scenes.map((scene) => <SceneCard key={scene.id} scene={scene} />)}
  </div>
)

export default SceneList
