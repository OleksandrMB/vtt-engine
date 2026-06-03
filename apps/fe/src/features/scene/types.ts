export type NavMode = "free" | "grid"

export interface SceneSettings {
  mode: NavMode
}

export interface TokenData {
  id: string
  name: string
  position: { x: number; y: number }
}
