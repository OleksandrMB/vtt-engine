import { useShallow } from "zustand/shallow"
import { useSceneStore } from "@/features/scene/store"
import { Token } from "./Token"

export function TokenLayer() {
  const isGM = useSceneStore((s) => s.isGM)
  const tokenIds = useSceneStore(
    useShallow((state) =>
      state.tokens
        .filter((t) => t.visible && (isGM || t.layer !== "gm"))
        .sort((a, b) => a.sort - b.sort)
        .map((t) => t.id)
    )
  )

  return (
    <>
      {tokenIds.map((id) => (
        <Token key={id} id={id} />
      ))}
    </>
  )
}
