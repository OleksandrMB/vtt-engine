// features/scene/components/SceneCanvas.tsx
import {
  useRef,
  useCallback,
  type ReactNode,
  type WheelEvent,
  type PointerEvent,
} from "react"
import { useSceneStore } from "@/features/scene/store"

const MIN_ZOOM = 0.2
const MAX_ZOOM = 3
const ZOOM_STEP = 0.001

export function SceneCanvas({ children }: { children: ReactNode }) {
  const camera = useSceneStore((s) => s.camera)
  const setCamera = useSceneStore((s) => s.setCamera)
  const isPanning = useRef(false)
  const lastPointer = useRef({ x: 0, y: 0 })

  const handleWheel = useCallback(
    (e: WheelEvent) => {
      e.preventDefault()
      const rect = e.currentTarget.getBoundingClientRect()
      const pointerX = e.clientX - rect.left
      const pointerY = e.clientY - rect.top

      const nextZoom = Math.min(
        MAX_ZOOM,
        Math.max(MIN_ZOOM, camera.zoom - e.deltaY * ZOOM_STEP * camera.zoom)
      )

      // zoom toward the cursor, not the top-left corner
      const worldX = (pointerX - camera.x) / camera.zoom
      const worldY = (pointerY - camera.y) / camera.zoom

      setCamera({
        zoom: nextZoom,
        x: pointerX - worldX * nextZoom,
        y: pointerY - worldY * nextZoom,
      })
    },
    [camera, setCamera]
  )

  // pan with middle-mouse or space+left-click (left-click alone is reserved for token drag/select)
  const handlePointerDown = (e: PointerEvent) => {
    const isPanTrigger = e.button === 1 || (e.button === 0 && e.shiftKey)
    if (!isPanTrigger) return
    isPanning.current = true
    lastPointer.current = { x: e.clientX, y: e.clientY }
    e.currentTarget.setPointerCapture(e.pointerId)
  }

  const handlePointerMove = (e: PointerEvent) => {
    if (!isPanning.current) return
    const dx = e.clientX - lastPointer.current.x
    const dy = e.clientY - lastPointer.current.y
    lastPointer.current = { x: e.clientX, y: e.clientY }
    setCamera({ x: camera.x + dx, y: camera.y + dy })
  }

  const handlePointerUp = (e: PointerEvent) => {
    isPanning.current = false
    e.currentTarget.releasePointerCapture(e.pointerId)
  }

  return (
    <div
      className="relative h-svh w-full touch-none overflow-hidden bg-slate-950"
      onWheel={handleWheel}
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
    >
      <div
        className="absolute top-0 left-0 origin-top-left"
        style={{
          transform: `translate(${camera.x}px, ${camera.y}px) scale(${camera.zoom})`,
        }}
      >
        {children}
      </div>
    </div>
  )
}
