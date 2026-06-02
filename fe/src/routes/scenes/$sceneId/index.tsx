import { Button } from "@/components/ui/button"
import useDragAndDrop from "@/hooks/useDragAndDrop"
import { createFileRoute } from "@tanstack/react-router"
import clsx from "clsx"
import { memo } from "react"
import { create } from "zustand"
import { useShallow } from "zustand/shallow"

export const Route = createFileRoute("/scenes/$sceneId/")({
  component: ScenePage,
})

export type NavMode = "free" | "grid"
export interface SceneSettings {
  mode: NavMode
}

export interface TokenData {
  id: string
  name: string
  shape: string
  position: { x: number; y: number }
}

const initialSettings: SceneSettings = {
  mode: "grid",
}

const initailData = [
  { id: "1", name: "Goblin", shape: "circle", position: { x: 105, y: 155 } },
  { id: "2", name: "Hero", shape: "circle", position: { x: 305, y: 205 } },
  { id: "3", name: "Goblin", shape: "circle", position: { x: 105, y: 155 } },
  { id: "4", name: "Hero", shape: "circle", position: { x: 305, y: 205 } },
  { id: "5", name: "Goblin", shape: "circle", position: { x: 105, y: 155 } },
  { id: "6", name: "Hero", shape: "circle", position: { x: 305, y: 205 } },
  { id: "7", name: "Goblin", shape: "circle", position: { x: 105, y: 155 } },
  { id: "8", name: "Hero", shape: "circle", position: { x: 305, y: 205 } },
  { id: "9", name: "Goblin", shape: "circle", position: { x: 105, y: 155 } },
  { id: "11", name: "Hero", shape: "circle", position: { x: 305, y: 205 } },
  { id: "22", name: "Goblin", shape: "circle", position: { x: 105, y: 155 } },
  { id: "33", name: "Hero", shape: "circle", position: { x: 305, y: 205 } },
  { id: "44", name: "Goblin", shape: "circle", position: { x: 105, y: 155 } },
  { id: "55", name: "Hero", shape: "circle", position: { x: 305, y: 205 } },
  { id: "66", name: "Goblin", shape: "circle", position: { x: 105, y: 155 } },
  { id: "77", name: "Hero", shape: "circle", position: { x: 305, y: 205 } },
  { id: "88", name: "Goblin", shape: "circle", position: { x: 105, y: 155 } },
  { id: "99", name: "Hero", shape: "circle", position: { x: 305, y: 205 } },
]

interface SceneStore {
  tokens: TokenData[]
  settings: SceneSettings
  updateTokenPosition: (
    id: string,
    newPosition: { x: number; y: number }
  ) => void
  updateSettings: <K extends keyof SceneSettings>(
    key: K,
    value: SceneSettings[K]
  ) => void
}

export const useScene = create<SceneStore>((set) => ({
  tokens: initailData,
  settings: initialSettings,

  updateTokenPosition: (id, newPosition) =>
    set((state) => ({
      tokens: state.tokens.map((token) =>
        token.id === id ? { ...token, position: newPosition } : token
      ),
    })),

  updateSettings: (key, value) =>
    set((state) => ({ settings: { ...state.settings, [key]: value } })),
}))

export const useTokenById = (id: string) => {
  return useScene(useShallow((state) => state.tokens.find((t) => t.id === id)))
}

function ScenePage() {
  return (
    <>
      <Scene />
    </>
  )
}

function Scene() {
  const mode = useScene((state) => state.settings.mode)
  const tokenIds = useScene(
    useShallow((state) => state.tokens.map((t) => t.id))
  )

  const updateSettings = useScene((state) => state.updateSettings)
  const toggleMode = () => {
    updateSettings("mode", mode === "free" ? "grid" : "free")
  }

  const gridStyle = {
    backgroundImage: `
      linear-gradient(to right, var(--grid-color) 1px, transparent 1px),
      linear-gradient(to bottom, var(--grid-color) 1px, transparent 1px)
    `,
    backgroundSize: `${50}px ${50}px`,
  }

  return (
    <div
      className={clsx(
        "bg-size relative min-h-svh w-full",
        "[--grid-color:rgba(0,0,0,0.2)]",
        "dark:bg-slate-900 dark:[--grid-color:rgba(255,255,255,0.15)]"
      )}
      style={mode === "grid" ? gridStyle : undefined}
    >
      <Button onClick={toggleMode}>Toggle</Button>
      {tokenIds.map((id) => {
        return <Token key={id} id={id} />
      })}
    </div>
  )
}

const Token = memo(({ id }: { id: string }) => {
  const token = useTokenById(id)
  if (!token) return null

  return <TokenInner token={token} />
})

const TokenInner = ({ token }: { token: TokenData }) => {
  const { handlePointerDown, handlePointerMove, handlePointerUp, position } =
    useDragAndDrop(token)

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className={clsx(
        "absolute top-0 left-0 flex size-10 cursor-grab items-center justify-center rounded-full bg-amber-200 select-none"
      )}
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`,
      }}
    >
      {token.name.charAt(0)}
    </div>
  )
}
