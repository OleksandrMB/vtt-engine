import { Settings } from "lucide-react"
import clsx from "clsx"
import { useState } from "react"
import CreateSceneDialog from "./components/CreateSceneDialog"
import type { Scene } from "./types"

const SCENES = [
  {
    id: "1",
    title: "N",
    image: "assets/FhJllIs.jpg",
    gridSize: "50",
  },
]

const SceneList = () => {
  const [scenes, setScenes] = useState<Scene[]>(SCENES)

  const createScene = (scene: Scene) => {
    setScenes((prev) => {
      return [...prev, scene]
    })
  }

  return (
    <>
      <div className="min-h-screen px-6 pt-10 pb-32 md:px-12 lg:px-18 xl:px-24 2xl:px-30">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6">
          {scenes.map((scene) => (
            <SceneContainer key={scene.id} scene={scene} />
          ))}
        </div>
      </div>
      <CreateSceneDialog onCreate={createScene} />
    </>
  )
}

const SceneContainer = ({ scene }: { scene: Scene }) => (
  <div className="group relative flex h-40 items-center justify-center overflow-hidden rounded-2xl text-xl font-semibold text-white hover:cursor-pointer">
    <div
      className="absolute inset-0 bg-cover bg-center transition-transform duration-500 group-hover:scale-110"
      style={{ backgroundImage: `url(${scene.image})` }}
    />

    <div className="absolute inset-0 bg-black/40 backdrop-blur-xs transition-transform duration-500 group-hover:bg-black/55" />
    <div className="absolute top-3 right-3 md:top-2 md:right-2">
      <Settings
        className={clsx(
          "text-white/80 md:text-white/60",
          "transition-all duration-300",

          // desktop animation
          "group-hover:opacity-100 hover:text-white md:translate-y-1 md:scale-75 md:opacity-0 md:group-hover:translate-y-0 md:group-hover:scale-100",

          // mobile always visible
          "size-7 translate-y-0 scale-100 opacity-55"
        )}
      />
    </div>
    <h2 className="relative z-10 select-none">{scene.title}</h2>
  </div>
)

export default SceneList
