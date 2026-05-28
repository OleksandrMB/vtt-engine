import { Button } from "@/components/ui/button"

type Scene = {
  title: string
  image: string
}

const SCENES = [
  {
    title: "Big Ass Snow Encounter",
    image: "src/assets/FhJllIs.jpg",
  },
  {
    title: "Sewers Massacre",
    image: "src/assets/6v5nqzllhf851.jpg",
  },
]

const SceneList = () => {
  return (
    <>
      <div className="flex min-h-screen justify-center overflow-y-auto bg-zinc-900 pt-10 pb-32">
        <div className="grid w-full auto-rows-max grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6 px-6">
          {SCENES.map((scene, index) => (
            <SceneContainer
              key={index}
              title={scene.title}
              image={scene.image}
            />
          ))}
        </div>
      </div>
      <CreateSceneBtn />
    </>
  )
}

const SceneContainer = ({ title, image }: Scene) => {
  return (
    <div className="group rounded-x relative flex h-40 items-center justify-center overflow-hidden rounded-2xl text-xl font-semibold text-white">
      <div
        className="absolute inset-0 scale-110 bg-cover bg-center"
        style={{ backgroundImage: `url(${image})` }}
      />

      <div className="absolute inset-0 bg-gradient-to-b from-black/40 via-black/20 to-black/60" />

      <div className="absolute inset-0 bg-white/10 backdrop-blur-xs" />

      {/* Content */}
      <h1 className="relative z-10"> {title}</h1>
    </div>
  )
}

const CreateSceneBtn = () => {
  return (
    <div className="fixed bottom-5 left-1/2 w-full -translate-x-1/2 px-6">
      <Button className="w-full p-6">
        <p>Create a Scene</p>
      </Button>
    </div>
  )
}

export default SceneList
