import { useShallow } from "zustand/react/shallow"
import { useScene } from "../store"

export const useTokenById = (id: string) => {
  return useScene(useShallow((state) => state.tokens.find((t) => t.id === id)))
}
