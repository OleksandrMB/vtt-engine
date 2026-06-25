import { useState } from "react"

export type Game = {
  id: string
  name: string
  backgroundUrl: string
  sceneCount: string
  playerCount: string
  lastPlayed: string
}

const MOCK_GAMES: Game[] = [
  {
    id: "game-1",
    name: "The Curse of Strahd",
    backgroundUrl: "/assets/6v5nqzllhf851.jpg",
    sceneCount: "12",
    playerCount: "5",
    lastPlayed: "2h",
  },
  {
    id: "game-2",
    name: "Descent into Avernus",
    backgroundUrl: "/assets/6v5nqzllhf851.jpg",
    sceneCount: "8",
    playerCount: "4",
    lastPlayed: "1d",
  },
  {
    id: "game-3",
    name: "Rime of the Frostmaiden",
    backgroundUrl: "/assets/6v5nqzllhf851.jpg",
    sceneCount: "5",
    playerCount: "6",
    lastPlayed: "3d",
  },
]

export const useGames = () => {
  const [games, setGames] = useState<Game[]>(MOCK_GAMES)

  const createGame = () => {
    const newGame: Game = {
      id: `game-${Date.now()}`,
      name: `New Campaign ${games.length + 1}`,
      backgroundUrl: "",
      sceneCount: "0",
      playerCount: "0",
      lastPlayed: "just now",
    }
    setGames((prev) => [newGame, ...prev])
  }

  return {
    games,
    isLoading: false,
    isError: false,
    createGame,
  }
}
