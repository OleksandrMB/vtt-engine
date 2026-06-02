import { useScene, type TokenData } from "@/routes/scenes/$sceneId"
import { useState } from "react"

export default function DragAndDrop(token: TokenData) {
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
    const currentMode = useScene.getState().settings.mode
    if (currentMode === "free") {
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

  return { handlePointerDown, handlePointerMove, handlePointerUp, position }
}
