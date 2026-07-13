import { useEffect, useState } from "react"
import { Swords } from "lucide-react"
import { GameToolbar } from "@/components/ui/GameToolbar"
import {
  GameSkeleton,
  GameEmptyState,
  GameErrorState,
} from "./components/GameStates"
import { useGames } from "./hooks/useGames"
import CreateGameDialog from "./components/CreateGameDialog"
import { GameCardItem } from "./components/GameCardItem"
import { CollectionView } from "@/components/ui/CollectionView"

const FLOATING_BUTTON_SCROLL_THRESHOLD = 200

const GameList = () => {
  const [searchQuery, setSearchQuery] = useState("")
  const [viewMode, setViewMode] = useState<"grid" | "list">("grid")
  const [showFloatingButton, setShowFloatingButton] = useState(false)
  const { games, isLoading, isError, createGame } = useGames()

  const [dialogOpen, setDialogOpen] = useState(false)

  useEffect(() => {
    const handleScroll = () =>
      setShowFloatingButton(window.scrollY > FLOATING_BUTTON_SCROLL_THRESHOLD)
    window.addEventListener("scroll", handleScroll)
    return () => window.removeEventListener("scroll", handleScroll)
  }, [])

  const filteredGames = games.filter((g) =>
    g.name.toLowerCase().includes(searchQuery.toLowerCase())
  )

  return (
    <div className="px-4 py-8 pb-32 sm:px-6 lg:px-8">
      <GamePageHeader gameCount={games.length} />

      <div className="mb-8">
        <GameToolbar
          onSearch={setSearchQuery}
          onViewChange={setViewMode}
          onCreateGame={() => setDialogOpen(true)}
        />
      </div>

      <GameGrid
        games={filteredGames}
        isLoading={isLoading}
        isError={isError}
        viewMode={viewMode}
      />
      <CreateGameDialog
        open={dialogOpen}
        onOpenChange={setDialogOpen}
        onCreate={createGame}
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
    {/* Left: title + meta */}
    <div className="flex items-center gap-3.5">
      <div className="flex size-10 shrink-0 items-center justify-center rounded-xl border border-white/10 bg-white/5">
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
  games: ReturnType<typeof useGames>["games"]
  isLoading: boolean
  isError: boolean
  viewMode: "grid" | "list"
}

const GameGrid = ({ games, isLoading, isError, viewMode }: GameGridProps) => (
  <>
    {isLoading &&
      Array.from({ length: 6 }).map((_, i) => <GameSkeleton key={i} />)}
    {isError && <GameErrorState />}
    {!isLoading && !isError && games.length === 0 && <GameEmptyState />}

    {!isLoading && !isError && games.length > 0 && (
      <CollectionView
        items={games}
        viewMode={viewMode}
        keyExtractor={(game) => game.id}
        renderGridItem={(game) => <GameCardItem game={game} viewMode="grid" />}
        renderListItem={(game) => <GameCardItem game={game} viewMode="list" />}
      />
    )}
  </>
)

export default GameList
