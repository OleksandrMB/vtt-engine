import { Button } from "@/components/ui/button"
import { useScene } from "@/features/scene/store"
import { createFileRoute } from "@tanstack/react-router"
import clsx from "clsx"
import { useShallow } from "zustand/shallow"
import { Token } from "@/features/scene/components/Token"

export const Route = createFileRoute("/campaigns/$campId/scenes/$sceneId/")({
  component: ScenePage,
})

const scocket = new WebSocket("ws://localhost:3000/ws")

scocket.addEventListener("open", (event) => {
  console.log("EVENT from addEventListener: ", event)
})

function ScenePage() {
  return (
    <>
      <Scene />
    </>
  )
}

const gridStyle = {
  backgroundImage: `
      linear-gradient(to right, var(--grid-color) 1px, transparent 1px),
      linear-gradient(to bottom, var(--grid-color) 1px, transparent 1px)
    `,
  backgroundSize: `${50}px ${50}px`,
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
      <Button>Create token</Button>
      {tokenIds.map((id) => {
        return <Token key={id} id={id} />
      })}
    </div>
  )
}
