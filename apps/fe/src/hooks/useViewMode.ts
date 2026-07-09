import { useState } from "react"
import type { ViewMode } from "@/components/ui/CollectionView"

export function useViewMode(
  storageKey: string,
  defaultMode: ViewMode = "grid"
) {
  const [viewMode, setViewModeState] = useState<ViewMode>(() => {
    if (typeof window === "undefined") return defaultMode
    const stored = localStorage.getItem(storageKey)
    return stored === "grid" || stored === "list" ? stored : defaultMode
  })

  const setViewMode = (mode: ViewMode) => {
    setViewModeState(mode)
    localStorage.setItem(storageKey, mode)
  }

  return { viewMode, setViewMode }
}
