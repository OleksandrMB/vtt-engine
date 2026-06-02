import { memo } from "react"
import type { TokenData } from "../types"
import clsx from "clsx"
import useDragAndDrop from "../hooks/useDragAndDrop"
import { useTokenById } from "../hooks/useTokenById"

export const Token = memo(({ id }: { id: string }) => {
  const token = useTokenById(id)
  if (!token) return null

  return <TokenInner token={token} />
})

const TokenInner = ({ token }: { token: TokenData }) => {
  const { handlePointerDown, handlePointerMove, handlePointerUp, position } =
    useDragAndDrop(token)

  return (
    <div
      onPointerDown={handlePointerDown}
      onPointerMove={handlePointerMove}
      onPointerUp={handlePointerUp}
      className={clsx(
        "absolute top-1 left-0 flex size-10 cursor-grab items-center justify-center rounded-full bg-amber-200 select-none"
      )}
      style={{
        transform: `translate(${position.x}px, ${position.y}px)`,
      }}
    >
      {token.name.charAt(-1)}
    </div>
  )
}
