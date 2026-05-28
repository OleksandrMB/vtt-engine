import { Button } from "@/components/ui/button"
import { createFileRoute } from "@tanstack/react-router"
import clsx from "clsx"
import { useState } from "react"

export const Route = createFileRoute("/scenes/$sceneId/")({
  component: ScenePage,
})

export interface TokenData {
  id: string
  name: string
  shape: string
  position: { x: number; y: number }
}

interface SceneProps {
  tokens: TokenData[]
}

type NavMode = "free" | "grid"

function ScenePage() {
  const [tokens, _] = useState<TokenData[]>([
    { id: "1", name: "Goblin", shape: "circle", position: { x: 105, y: 155 } },
    { id: "2", name: "Hero", shape: "circle", position: { x: 305, y: 205 } },
  ])
  return (
    <>
      <Scene tokens={tokens} />
    </>
  )
}

function Scene({ tokens }: SceneProps) {
  const [navMode, setNavMode] = useState<NavMode>("grid")
  const gridStyle = {
    backgroundImage: `
    linear-gradient(to right, rgba(0, 0, 0, 0.2) 1px, transparent 1px),
    linear-gradient(to bottom, rgba(0, 0, 0, 0.2) 1px, transparent 1px)
  `,
    backgroundSize: `${50}px ${50}px`,
  }

  return (
    <div
      className="bg-size relative min-h-svh w-full bg-red-300"
      style={navMode === "grid" ? gridStyle : undefined}
    >
      <Button
        onClick={() => {
          setNavMode((prev) => (prev === "free" ? "grid" : "free"))
        }}
      >
        Toggle
      </Button>
      {tokens.map((token) => {
        return <Token token={token} navMode={navMode} />
      })}
    </div>
  )
}

function Token({ token, navMode }: { token: TokenData; navMode: NavMode }) {
  const [position, setPosition] = useState(token.position)
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)
  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()

    e.currentTarget.setPointerCapture(e.pointerId)
    const offsetX = e.clientX - position.x
    const offsetY = e.clientY - position.y
    setDragOffset({ x: offsetX, y: offsetY })
    setIsDragging(true)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return

    const newX = e.clientX - dragOffset.x
    const newY = e.clientY - dragOffset.y
    setPosition({ x: newX, y: newY })
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false)
    e.currentTarget.releasePointerCapture(e.pointerId)
    updatePositionGrid({ x: e.clientX, y: e.clientY })
  }

  const updatePositionGrid = ({ x, y }: { x: number; y: number }) => {
    if (navMode === "free") {
      setPosition({
        x: x - dragOffset.x,
        y: y - dragOffset.y,
      })
      return
    }

    const cellLeft = Math.floor(x / 50) * 50
    const cellTop = Math.floor(y / 50) * 50

    const cellCenterX = cellLeft + 25
    const cellCenterY = cellTop + 25

    const tokenHalfSize = 20

    setPosition({
      x: cellCenterX - tokenHalfSize,
      y: cellCenterY - tokenHalfSize,
    })
  }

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
