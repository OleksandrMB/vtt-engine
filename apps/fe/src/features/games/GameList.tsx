import { useEffect, useState } from "react"
import { Swords } from "lucide-react"

import { GameToolbar } from "@/components/ui/GameToolbar"

import { GameCard } from "./components/GameCard"
import { GameListCard } from "./components/GameListCard"
import CreateGameDialog from "./components/CreateGameDialog"
import {
  GameSkeleton,
  GameEmptyState,
  GameErrorState,
} from "./components/GameStates"
import { useGames } from "./hooks/useGames"
import type { GameWithStats } from "@vtt/shared"

const FLOATING_BUTTON_SCROLL_THRESHOLD = 200
const SKELETON_COUNT = 6

type ViewMode = "grid" | "list"

const GameList = () => {
  const [searchQuery, setSearchQuery] = useState("")
  const [viewMode, setViewMode] = useState<ViewMode>("grid")
  const [showFloatingButton, setShowFloatingButton] = useState(false)
  const [isCreateDialogOpen, setIsCreateDialogOpen] = useState(false)

  const { games, isLoading, isError, createGame } = useGames()

  useEffect(() => {
    const handleScroll = () =>
      setShowFloatingButton(window.scrollY > FLOATING_BUTTON_SCROLL_THRESHOLD)

    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const filteredGames = games.filter((game: GameWithStats) =>
    game.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="px-4 py-8 pb-32 sm:px-6 lg:px-8">
      <GamePageHeader gameCount={games.length} />

      <div className="mb-8">
        <GameToolbar
          onSearch={setSearchQuery}
          onViewChange={setViewMode}
          onCreateGame={() => setIsCreateDialogOpen(true)}
        />
      </div>

      <GameGrid
        games={filteredGames}
        isLoading={isLoading}
        isError={isError}
        viewMode={viewMode}
      />

      <CreateGameDialog
        onCreate={createGame}
        open={isCreateDialogOpen}
        onOpenChange={setIsCreateDialogOpen}
        isVisible={showFloatingButton}
      />
    </div>
  )
}

type GamePageHeaderProps = {
  gameCount: number
}

const GamePageHeader = ({ gameCount }: GamePageHeaderProps) => (
  <div className="mb-8 flex items-start justify-between gap-4">
    <div className="flex items-center gap-3.5">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/[0.05]">
        <Swords className="size-5 text-white/50" />
      </div>
      <div>
        <h1 className="font-serif text-2xl font-bold tracking-tight text-white md:text-3xl">
          Campaigns
        </h1>
        <p className="mt-0.5 text-[13px] text-white/35">
          {gameCount === 0
            ? "No campaigns yet"
            : `${gameCount} campaign${gameCount === 1 ? "" : "s"}`}
        </p>
      </div>
    </div>
  </div>
)

type GameGridProps = {
  games: GameWithStats[]
  isLoading: boolean
  isError: boolean
  viewMode: ViewMode
}

const GameGrid = ({ games, isLoading, isError, viewMode }: GameGridProps) => (
  <>
    {isLoading &&
      Array.from({ length: SKELETON_COUNT }).map((_, i) => (
        <GameSkeleton key={i} />
      ))}

    {isError && <GameErrorState />}

    {!isLoading && !isError && games.length === 0 && <GameEmptyState />}

    {!isLoading && !isError && games.length > 0 && (
      <div
        className={
          viewMode === "grid"
            ? "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3"
            : "flex flex-col gap-3"
        }
      >
        {games.map((game) =>
          viewMode === "grid" ? (
            <GameCard key={game.id} game={game} />
          ) : (
            <GameListCard key={game.id} game={game} />
          )
        )}
      </div>
    )}
  </>
)

export default GameList
