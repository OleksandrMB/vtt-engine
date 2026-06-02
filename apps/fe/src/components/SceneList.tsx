import { Button } from "@/components/ui/button"
import { Plus, Settings } from "lucide-react"
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
  DialogClose,
} from "./ui/dialog"
import clsx from "clsx"

type Scene = {
  id: string
  title: string
  image: string
}

const SCENES: Scene[] = [
  {
    id: "1",
    title: "Big Ass Snow Encounter",
    image: "src/assets/FhJllIs.jpg",
  },
  {
    id: "2",
    title: "Sewers Massacre",
    image: "src/assets/6v5nqzllhf851.jpg",
  },
]

const SceneList = () => {
  return (
    <>
      <div className="min-h-screen px-6 pt-10 pb-32 md:px-12 lg:px-18 xl:px-24 2xl:px-30">
        <div className="grid grid-cols-[repeat(auto-fit,minmax(240px,1fr))] gap-6">
          {SCENES.map((scene) => (
            <SceneContainer key={scene.id} scene={scene} />
          ))}
        </div>
      </div>

      <Dialog>
        <DialogTrigger
          nativeButton={false}
          render={
            <div className="fixed right-6 bottom-5 left-6 cursor-pointer md:left-auto" />
          }
        >
          <Button className="p-6 md:size-14 md:rounded-full" tabIndex={-1}>
            <Plus className="size-5 md:size-8" />
            <div className="md:hidden">Create a Scene</div>
          </Button>
        </DialogTrigger>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Create Scene</DialogTitle>
          </DialogHeader>

          <div className="space-y-4">
            <input
              className="w-full rounded-md border p-2"
              placeholder="Scene name"
            />
          </div>
          <DialogFooter>
            <DialogClose render={<Button type="submit">Save Changes</Button>} />
          </DialogFooter>
        </DialogContent>
      </Dialog>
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
