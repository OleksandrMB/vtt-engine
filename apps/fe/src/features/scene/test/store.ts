import { create } from "zustand"

type Position = { x: number; y: number }
type Token = { id: string; name: string; imageUrl: string; position: Position }
type Scene = { id: string; name: string; tokenIds: string[] } // simplified for the test

interface GameState {
  socket: WebSocket | null
  isConnected: boolean
  activeScene: Scene | null
  tokens: Record<string, Token>

  // Actions
  connect: (playerId: string, name: string) => void
  joinGame: (
    playerId: string,
    name: string,
    gameId: string,
    sceneId: string
  ) => void
  moveToken: (tokenId: string, x: number, y: number) => void
}

export const useGameStore = create<GameState>((set, get) => ({
  socket: null,
  isConnected: false,
  activeScene: null,
  tokens: {},

  connect: (playerId, name) => {
    if (get().socket) return

    const ws = new WebSocket("ws://localhost:3000/ws")

    ws.onopen = () => {
      console.log("[WS] Connected to Fastify!")
      set({ socket: ws, isConnected: true })
    }

    ws.onmessage = (event) => {
      const message = JSON.parse(event.data)
      console.log("[WS INCOMING]", message)
    }

    ws.onclose = () => set({ socket: null, isConnected: false })
  },

  // WS send
  joinGame: (playerId, name, gameId, sceneId) => {
    const { socket } = get()
    if (!socket) return

    socket.send(
      JSON.stringify({
        type: "JOIN_GAME",
        payload: { playerId, name, gameId, sceneId },
      })
    )
  },

  // WS send (and optimistic UI update)
  moveToken: (tokenId, x, y) => {
    const { socket } = get()
    if (!socket) return

    socket.send(
      JSON.stringify({
        type: "MOVE_TOKEN",
        payload: { tokenId, newPosition: { x, y } },
      })
    )

    set((state) => ({
      tokens: {
        ...state.tokens,
        [tokenId]: { ...state.tokens[tokenId], position: { x, y } },
      },
    }))
  },
}))
