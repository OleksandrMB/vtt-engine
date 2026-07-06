import { useState } from "react"
import { Users, Grid3X3, Maximize, MoreHorizontal } from "lucide-react"
import type { GameWithStats } from "@vtt/shared"
import { useNavigate } from "@tanstack/react-router"
import { formatLastPlayed } from "../utils/index"

export const GameCard = ({ game }: { game: GameWithStats }) => {
  const [imgError, setImgError] = useState(false)
  const navigate = useNavigate()

  return (
    <div
      onClick={() =>
        navigate({
          to: "/campaigns/$campId/scenes",
          params: { campId: game.id },
        })
      }
      className="group relative flex h-85 cursor-pointer flex-col overflow-hidden rounded-xl border border-white/6 bg-[#09090b] shadow-lg transition-all duration-500 hover:-translate-y-1 hover:border-white/12 hover:shadow-2xl hover:shadow-black/60"
    >
      <GameBackground
        url={game.imageUrl}
        name={game.name}
        hasError={imgError}
        onError={() => setImgError(true)}
      />
      <GameActionsMenu />
      <GameFooter
        name={game.name}
        sceneCount={game.sceneCount}
        playerCount={game.playerCount}
        lastPlayed={game.lastPlayed}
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

const GameBackground = ({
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

const GameActionsMenu = () => (
  <div className="absolute top-3.5 right-3.5 z-20">
    <button
      className="flex size-8.5 items-center justify-center rounded-[10px] border border-white/12 bg-white/[0.07] text-white/70 backdrop-blur-xl transition-all duration-200 hover:bg-white/[0.14] hover:text-white"
      onClick={(e) => e.stopPropagation()}
    >
      <MoreHorizontal className="size-4" />
      <span className="sr-only">More options</span>
    </button>
  </div>
)

type GameFooterProps = {
  name: string
  sceneCount: number
  playerCount: number
  lastPlayed: string | Date
}

const GameFooter = ({
  name,
  sceneCount,
  playerCount,
  lastPlayed,
}: GameFooterProps) => (
  <div className="absolute inset-x-0 bottom-0 z-10 flex flex-col">
    <div className="absolute inset-0 -z-10 bg-linear-to-t from-black/70 to-transparent" />

    {/* px-4 matches the mx-4 on the pill so title and pill edges are flush */}
    <div className="px-4 pt-20 pb-2.5">
      <h2 className="truncate font-serif text-[1.35rem] font-bold tracking-tight text-white drop-shadow">
        {name}
      </h2>
      <div className="mt-1 flex items-center gap-1.5 text-[12px] text-white/45">
        <span>Adventure</span>
      </div>
    </div>
    <GameStats
      playerCount={playerCount}
      sceneCount={sceneCount}
      lastPlayed={lastPlayed}
    />
  </div>
)

type GameStatsProps = {
  playerCount: number
  sceneCount: number
  lastPlayed: string | Date
}

const GameStats = ({ playerCount, sceneCount, lastPlayed }: GameStatsProps) => (
  <div className="mx-4 mb-4 flex items-center rounded-xl border border-white/12 bg-white/[0.07] backdrop-blur-xl">
    <div className="flex flex-1 flex-col items-center gap-0.5 py-2.5">
      <div className="flex items-center gap-1.5 font-semibold text-white">
        <Users className="size-3.5 text-white/50" />
        <span className="text-[13px]">{playerCount}</span>
      </div>
      <span className="text-[10px] tracking-widest text-white/35 uppercase">
        Players
      </span>
    </div>

    <div className="h-6 w-px bg-white/10" />

    <div className="flex flex-1 flex-col items-center gap-0.5 py-2.5">
      <div className="flex items-center gap-1.5 font-semibold text-white">
        <Grid3X3 className="size-3.5 text-white/50" />
        <span className="text-[13px]">{sceneCount}</span>
      </div>
      <span className="text-[10px] tracking-widest text-white/35 uppercase">
        Scenes
      </span>
    </div>

    <div className="h-6 w-px bg-white/10" />

    <div className="flex flex-1 flex-col items-center gap-0.5 py-2.5">
      <div className="flex items-center gap-1.5 font-semibold text-white">
        <Maximize className="size-3.5 text-white/50" />
        <span className="text-[13px]">{formatLastPlayed(lastPlayed)} ago</span>
      </div>
      <span className="text-[10px] tracking-widest text-white/35 uppercase">
        Last Played
      </span>
    </div>
  </div>
)
