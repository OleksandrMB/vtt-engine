import { useState } from "react"
import type { TokenData } from "../types"
import { useSceneStore } from "../store"

export default function DragAndDrop(token: TokenData) {
  const [currentMouse, setCurrentMouse] = useState({ x: 0, y: 0 })
  const [dragOffset, setDragOffset] = useState({ x: 0, y: 0 })
  const [isDragging, setIsDragging] = useState(false)

  const displayPosition = isDragging
    ? { x: currentMouse.x - dragOffset.x, y: currentMouse.y - dragOffset.y }
    : token.position

  const handlePointerDown = (e: React.PointerEvent<HTMLDivElement>) => {
    e.preventDefault()

    e.currentTarget.setPointerCapture(e.pointerId)
    const offsetX = e.clientX - token.position.x
    const offsetY = e.clientY - token.position.y
    setDragOffset({ x: offsetX, y: offsetY })
    setIsDragging(true)
  }

  const handlePointerMove = (e: React.PointerEvent<HTMLDivElement>) => {
    if (!isDragging) return

    const newX = e.clientX - dragOffset.x
    const newY = e.clientY - dragOffset.y
    setCurrentMouse({ x: newX, y: newY })
  }

  const handlePointerUp = (e: React.PointerEvent<HTMLDivElement>) => {
    setIsDragging(false)
    e.currentTarget.releasePointerCapture(e.pointerId)
    updatePositionGrid({ x: e.clientX, y: e.clientY })
  }

  const updatePositionGrid = ({ x, y }: { x: number; y: number }) => {
    const currentMode = useSceneStore.getState().settings.mode
    let finalPosition = { x: 0, y: 0 }

    if (currentMode === "free") {
      finalPosition = {
        x: x - dragOffset.x,
        y: y - dragOffset.y,
      }
    } else {
      const cellLeft = Math.floor(x / 50) * 50
      const cellTop = Math.floor(y / 50) * 50
      const tokenHalfSize = 20

      finalPosition = {
        x: cellLeft + 25 - tokenHalfSize,
        y: cellTop + 25 - tokenHalfSize,
      }
    }

    useSceneStore.getState().updateTokenPosition(token.id, finalPosition)
  }

  return {
    handlePointerDown,
    handlePointerMove,
    handlePointerUp,
    position: displayPosition,
  }
}
