export type CreateSceneDialogProps = {
  onCreate: (scene: Scene) => void
}

export type Scene = {
  id: string
  title: string
  image: string
  gridSize: string
}
