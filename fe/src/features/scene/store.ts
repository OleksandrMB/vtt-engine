import { create } from "zustand"
import type { SceneSettings, TokenData } from "./types"

const initialData: TokenData[] = []
const initialSettings: SceneSettings = { mode: "grid" }

interface SceneStore {
  tokens: TokenData[]
  settings: SceneSettings

  initializeScene: (tokens: TokenData[], settings: SceneSettings) => void

  updateSettings: <K extends keyof SceneSettings>(
    key: K,
    value: SceneSettings[K]
  ) => void
  updateTokenPosition: (id: string, pos: { x: number; y: number }) => void
}

export const useScene = create<SceneStore>()((set) => ({
  tokens: initialData,
  settings: initialSettings,

  initializeScene: (tokens, settings) => set({ tokens, settings }),

  updateTokenPosition: (id, newPosition) =>
    set((state) => ({
      tokens: state.tokens.map((token) =>
        token.id === id ? { ...token, position: newPosition } : token
      ),
    })),

  updateSettings: (key, value) =>
    set((state) => ({
      settings: { ...state.settings, [key]: value },
    })),
}))
