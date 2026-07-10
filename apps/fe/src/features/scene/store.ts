import { create, type StateCreator } from "zustand"
import type { Token, Scene, SceneWithTokens } from "@vtt/shared"

export type SceneMode = "grid" | "free"

export interface SceneSettings {
  mode: SceneMode
}

export interface Camera {
  x: number
  y: number
  zoom: number
}

interface SceneStore {
  scene: Scene | null
  tokens: Token[]
  settings: SceneSettings
  camera: Camera
  selectedTokenId: string | null
  currentUserId: string | null
  isGM: boolean

  initializeScene: (params: {
    scene: SceneWithTokens
    isGM: boolean
    currentUserId: string
    settings?: SceneSettings
  }) => void

  resetScene: () => void

  updateSettings: <K extends keyof SceneSettings>(
    key: K,
    value: SceneSettings[K]
  ) => void

  updateTokenPosition: (id: string, pos: { x: number; y: number }) => void
  setCamera: (patch: Partial<Camera>) => void
  selectToken: (id: string | null) => void
  canControlToken: (token: Token) => boolean
}

const defaultCamera: Camera = { x: 0, y: 0, zoom: 1 }

const initialState = {
  scene: null,
  tokens: [],
  settings: { mode: "grid" as SceneMode },
  camera: defaultCamera,
  selectedTokenId: null,
  currentUserId: null,
  isGM: false,
}

const storeSetup: StateCreator<SceneStore> = (set, get) => ({
  ...initialState,

  initializeScene: ({ scene, currentUserId, settings, isGM }) => {
    const { tokens, ...sceneData } = scene

    set((state) => ({
      scene: sceneData as Scene,
      tokens,
      isGM,
      currentUserId,
      settings: settings ?? state.settings,
      camera: defaultCamera,
      selectedTokenId: null,
    }))
  },

  resetScene: () => set({ ...initialState }),

  updateSettings: (key, value) =>
    set((state) => ({ settings: { ...state.settings, [key]: value } })),

  updateTokenPosition: (id, newPosition) =>
    set((state) => ({
      tokens: state.tokens.map((token) =>
        token.id === id
          ? { ...token, x: newPosition.x, y: newPosition.y }
          : token
      ),
    })),

  setCamera: (patch) =>
    set((state) => ({ camera: { ...state.camera, ...patch } })),

  selectToken: (id) => set({ selectedTokenId: id }),

  canControlToken: (token) => {
    const { isGM, currentUserId } = get()
    if (!currentUserId) return false
    return isGM || token.controlledBy === currentUserId
  },
})

export const useSceneStore = create<SceneStore>()(storeSetup)
