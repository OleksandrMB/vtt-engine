import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus } from "lucide-react"

import type { CreateSceneDialogProps, Scene } from "../types"
import { Button } from "@/components/ui/button"
import {
  Dialog,
  DialogClose,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog"
import {
  Field,
  FieldDescription,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"

const sceneSchema = z.object({
  title: z.string().min(1, "Scene name is required"),
  gridSize: z.coerce.number().min(1, "Grid size must be at least 1"),
  imageFile: z
    .instanceof(FileList)
    .refine((files) => files.length > 0, "Image is required")
    .transform((files) => files[0]),
})

type SceneFormInput = z.input<typeof sceneSchema>
type SceneFormOutput = z.output<typeof sceneSchema>

const CreateSceneDialog = ({ onCreate }: CreateSceneDialogProps) => {
  const [open, setOpen] = useState(false)

  const form = useForm<SceneFormInput, unknown, SceneFormOutput>({
    resolver: zodResolver(sceneSchema),
    mode: "onSubmit",
    defaultValues: {
      title: "",
      gridSize: 50,
    } as any,
  })

  const handleOpenChange = () => {
    setOpen((prev) => {
      if (!prev) {
        form.reset()
      }

      return !prev
    })
  }

  const onSubmit = (data: SceneFormOutput) => {
    const imageUrl = data.imageFile && URL.createObjectURL(data.imageFile)

    if (!imageUrl) {
      return
    }

    const newScene: Scene = {
      id: crypto.randomUUID(),
      title: data.title,
      gridSize: String(data.gridSize),
      image: imageUrl,
    }

    onCreate(newScene)
    setOpen(false)
  }

  return (
    <Dialog open={open} onOpenChange={handleOpenChange}>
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
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <DialogHeader className="pb-6">
            <DialogTitle>Create Scene</DialogTitle>
          </DialogHeader>

          <FieldGroup>
            <Controller
              name="title"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="name">Scene Name</FieldLabel>
                  <Input
                    {...field}
                    id="name"
                    aria-invalid={fieldState.invalid}
                    autoComplete="off"
                  />
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="imageFile"
              control={form.control}
              render={({
                field: { value, onChange, ...field },
                fieldState,
              }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="picture">Picture</FieldLabel>
                  <Input
                    {...field}
                    id="picture"
                    type="file"
                    accept="image/*"
                    aria-invalid={fieldState.invalid}
                    onChange={(e) => onChange(e.target.files)}
                  />
                  <FieldDescription>
                    Select a picture to upload.
                  </FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />

            <Controller
              name="gridSize"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="grid-size">Grid Size</FieldLabel>
                  <Input
                    {...field}
                    value={(field.value as string | number) ?? ""}
                    id="grid-size"
                    type="number"
                    min="1"
                    aria-invalid={fieldState.invalid}
                  />
                  <FieldDescription>Type your grid size</FieldDescription>
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter>
            <DialogClose render={<Button variant="outline">Cancel</Button>} />
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default CreateSceneDialog
