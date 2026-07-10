import type { Token } from "@vtt/db/schema"
import { create, type StateCreator } from "zustand"

export type SceneMode = "grid" | "free"

export interface SceneMeta {
  id: string

  backgroundUrl: string

  dimensions: { width: number; height: number }

  gridSize: number

  gridOffset: { x: number; y: number }
}

export interface SceneSettings {
  mode: SceneMode
}

export interface Camera {
  x: number

  y: number

  zoom: number
}

interface SceneStore {
  scene: SceneMeta | null

  tokens: Token[]

  settings: SceneSettings

  camera: Camera

  selectedTokenId: string | null

  currentUserId: string | null

  isGM: boolean

  initializeScene: (params: {
    scene: SceneMeta

    tokens: Token[]

    settings: SceneSettings

    currentUserId: string

    isGM: boolean
  }) => void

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

const storeSetup: StateCreator<SceneStore> = (set, get) => ({
  scene: null,

  tokens: [],

  settings: { mode: "grid" },

  camera: defaultCamera,

  selectedTokenId: null,

  currentUserId: null,

  isGM: false,

  initializeScene: ({ scene, tokens, settings, currentUserId, isGM }) =>
    set({
      scene,

      tokens,

      settings,

      currentUserId,

      isGM,

      camera: defaultCamera,
    }),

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

    return isGM || token.controlledBy === currentUserId
  },
})

export const useSceneStore = create<SceneStore>()(storeSetup)
