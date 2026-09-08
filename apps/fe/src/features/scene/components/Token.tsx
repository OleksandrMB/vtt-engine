import { useRef, type PointerEvent } from "react"
import { useSceneStore } from "@/features/scene/store"
import { patchTokenPosition } from "../api/tokens"

const SEND_THROTTLE_MS = 40

export function Token({ id }: { id: string }) {
  const token = useSceneStore((s) => s.tokens.find((t) => t.id === id))
  const scene = useSceneStore((s) => s.scene)
  const mode = useSceneStore((s) => s.settings.mode)
  const camera = useSceneStore((s) => s.camera)
  const canControl = useSceneStore((s) =>
    token ? s.canControlToken(token) : false
  )
  const sceneId = useSceneStore((s) => s.scene?.id)
  const updateTokenPosition = useSceneStore((s) => s.updateTokenPosition)
  const selectToken = useSceneStore((s) => s.selectToken)
  const selectedTokenId = useSceneStore((s) => s.selectedTokenId)
  const sendTokenMove = useSceneStore((s) => s.sendTokenMove)

  const lastSentRef = useRef(0)
  const dragStart = useRef<{
    pointerX: number
    pointerY: number
    tokenX: number
    tokenY: number
  } | null>(null)

  if (!token || !scene) return null

  const pixelSize = {
    width: token.width * scene.gridSize,
    height: token.height * scene.gridSize,
  }

  const snap = (value: number) =>
    Math.round(value / scene.gridSize) * scene.gridSize

  const handlePointerDown = (e: PointerEvent) => {
    if (!canControl) return
    e.stopPropagation()
    selectToken(id)
    dragStart.current = {
      pointerX: e.clientX,
      pointerY: e.clientY,
      tokenX: token.x,
      tokenY: token.y,
    }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (!dragStart.current) return
    const dx = (e.clientX - dragStart.current.pointerX) / camera.zoom
    const dy = (e.clientY - dragStart.current.pointerY) / camera.zoom

    let nextX = dragStart.current.tokenX + dx
    let nextY = dragStart.current.tokenY + dy
    if (mode === "grid") {
      nextX = snap(nextX)
      nextY = snap(nextY)
    }

    updateTokenPosition(id, { x: nextX, y: nextY })

    const now = performance.now()
    if (now - lastSentRef.current >= SEND_THROTTLE_MS) {
      lastSentRef.current = now
      sendTokenMove?.(id, nextX, nextY)
    }
  }

  const handlePointerUp = (e: PointerEvent) => {
    if (dragStart.current) {
      sendTokenMove?.(id, token.x, token.y)

      if (sceneId) {
        patchTokenPosition(sceneId, id, { x: token.x, y: token.y }).catch(
          (err) => {
            console.error("Failed to persist token position:", err)
          }
        )
      }
    }
    dragStart.current = null
    e.currentTarget.releasePointerCapture(e.pointerId)
  }

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className="absolute z-20 rounded-full border-2 border-white/70 bg-cover bg-center shadow-md"
      style={{
        left: token.x,
        top: token.y,
        width: pixelSize.width,
        height: pixelSize.height,
        transform: `rotate(${token.rotation}deg)`,
        backgroundImage: token.imageUrl ? `url(${token.imageUrl})` : undefined,
        cursor: canControl ? "grab" : "default",
        outline: selectedTokenId === id ? "2px solid #60a5fa" : undefined,
        touchAction: "none",
      }}
    />
  )
}
