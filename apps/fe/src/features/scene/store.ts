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
  sendTokenMove: ((tokenId: string, x: number, y: number) => void) | null
  setSendTokenMove: (fn: SceneStore["sendTokenMove"]) => void
  applyAuthoritativeTokenUpdate: (token: Token) => void

  initializeScene: (params: {
    scene: SceneWithTokens
    isGM: boolean
    currentUserId: string
    settings?: SceneSettings
  }) => void

  resetScene: () => void

  resyncScene: (params: {
    scene: SceneWithTokens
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

const initialState = {
  scene: null,
  tokens: [],
  settings: { mode: "grid" as SceneMode },
  camera: defaultCamera,
  selectedTokenId: null,
  currentUserId: null,
  isGM: false,
}

const toTime = (value: Date | string | null | undefined): number | null => {
  if (!value) return null
  const time = value instanceof Date ? value.getTime() : Date.parse(value)
  return Number.isNaN(time) ? null : time
}

const storeSetup: StateCreator<SceneStore> = (set, get) => ({
  ...initialState,
  sendTokenMove: null,
  setSendTokenMove: (fn) => set({ sendTokenMove: fn }),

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

  resyncScene: ({
    scene,
    currentUserId,
    isGM,
  }: {
    scene: SceneWithTokens
    currentUserId: string
    isGM: boolean
  }) => {
    const { tokens, ...sceneData } = scene
    set({ scene: sceneData as Scene, tokens, isGM, currentUserId })
  },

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

  applyAuthoritativeTokenUpdate: (incoming) =>
    set((state) => ({
      tokens: state.tokens.map((token) => {
        if (token.id !== incoming.id) return token

        // WS payloads arrive as raw JSON, so updatedAt may be a string here
        // while the store holds a Date. Normalise both before comparing.
        const incomingAt = toTime(incoming.updatedAt)
        const currentAt = toTime(token.updatedAt)
        if (incomingAt !== null && currentAt !== null && incomingAt <= currentAt)
          return token

        return { ...incoming, updatedAt: new Date(incoming.updatedAt) }
      }),
    })),
})

export const useSceneStore = create<SceneStore>()(storeSetup)
