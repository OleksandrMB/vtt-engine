import { useShallow } from "zustand/react/shallow"
import { useSceneStore } from "../store"

export const useTokenById = (id: string) => {
  return useSceneStore(
    useShallow((state) => state.tokens.find((t) => t.id === id))
  )
}
