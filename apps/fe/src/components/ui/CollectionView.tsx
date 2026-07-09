import { Fragment, type ReactNode } from "react"

export type ViewMode = "grid" | "list"

type CollectionViewProps<T> = {
  items: T[]
  viewMode: ViewMode
  keyExtractor: (item: T) => string
  renderGridItem: (item: T) => ReactNode
  renderListItem: (item: T) => ReactNode
  gridClassName?: string
  listClassName?: string
}

export function CollectionView<T>({
  items,
  viewMode,
  keyExtractor,
  renderGridItem,
  renderListItem,
  gridClassName = "grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3",
  listClassName = "flex flex-col gap-3",
}: CollectionViewProps<T>) {
  const renderItem = viewMode === "grid" ? renderGridItem : renderListItem

  return (
    <div className={viewMode === "grid" ? gridClassName : listClassName}>
      {items.map((item) => (
        <Fragment key={keyExtractor(item)}>{renderItem(item)}</Fragment>
      ))}
    </div>
  )
}
