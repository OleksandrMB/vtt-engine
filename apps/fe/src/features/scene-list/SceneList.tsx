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

const GAME_ID = "game-1"
const FLOATING_BUTTON_SCROLL_THRESHOLD = 200

const SceneList = () => {
  const [showFloatingButton, setShowFloatingButton] = useState(false)
  const { scenes, isLoading, isError, createScene } = useScenes(GAME_ID)

  useEffect(() => {
    const handleScroll = () =>
      setShowFloatingButton(window.scrollY > FLOATING_BUTTON_SCROLL_THRESHOLD)

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 pb-32 sm:px-6 lg:px-8">
      <SceneHeroBanner />

      <SceneGrid scenes={scenes} isLoading={isLoading} isError={isError} />

      <CreateSceneDialog
        onCreate={createScene}
        isVisible={showFloatingButton}
      />
    </div>
  )
}

// --- Page sections ---

const SceneHeroBanner = () => (
  <div className="relative mb-8 flex min-h-[260px] flex-col justify-center overflow-hidden rounded-2xl border border-border bg-card p-8 shadow-sm lg:p-12">
    <div
      className="absolute inset-0 bg-cover bg-center opacity-90"
      style={{ backgroundImage: "url('/assets/scenes-banner.png')" }}
    />
    <div className="absolute inset-0 bg-gradient-to-r from-background/90 via-background/40 to-transparent" />

    <div className="relative z-10 max-w-2xl">
      <h1 className="text-4xl font-bold tracking-tight text-foreground md:text-5xl">
        Scenes
      </h1>
      <p className="mt-4 text-lg text-muted-foreground">
        All your worlds, battlemaps, and environments. <br />
        Create, manage, and continue your legendary campaigns.
      </p>

      <Button
        size="lg"
        className="mt-6 gap-2 font-semibold shadow-md transition-transform hover:scale-105"
        onClick={() => document.getElementById("floating-create-btn")?.click()}
      >
        <Plus className="size-5" />
        New Scene
      </Button>
    </div>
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
