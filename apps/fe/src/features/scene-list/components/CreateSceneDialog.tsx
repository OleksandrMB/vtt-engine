import { useState } from "react"
import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import { z } from "zod"
import { Plus } from "lucide-react"
import clsx from "clsx"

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
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { ImageDropzone } from "@/components/ui/image-dropzone"
import { useUpload } from "@/hooks/useUpload"
import { useScenes } from "../hooks/useScenes"

const sceneSchema = z.object({
  title: z.string().min(1, "Scene name is required"),
  gridSize: z.coerce.number().min(1, "Grid size must be at least 1"),
  imageFile: z
    .any()
    .refine((file) => file !== undefined, "Image is required")
    .transform((file) => file as File),
})

type SceneFormInput = z.input<typeof sceneSchema>
type SceneFormOutput = z.output<typeof sceneSchema>

interface CreateSceneDialogProps {
  campId: string
  isVisible?: boolean
}

const CreateSceneDialog = ({
  campId,
  isVisible = true,
}: CreateSceneDialogProps) => {
  const [open, setOpen] = useState(false)

  const { createScene } = useScenes(campId)
  const { mutateAsync: uploadImage } = useUpload()

  const form = useForm<SceneFormInput, unknown, SceneFormOutput>({
    resolver: zodResolver(sceneSchema),
    mode: "onSubmit",
    defaultValues: {
      title: "",
      gridSize: 50,
      imageFile: undefined,
    },
  })

  const onSubmit = async (data: SceneFormOutput) => {
    if (!data.imageFile) return

    try {
      const uploadResult = await uploadImage(data.imageFile)

      createScene({
        gameId: campId,
        name: data.title,
        backgroundUrl: uploadResult.url,
        gridSize: data.gridSize,
        dimensions: { width: 2000, height: 2000 },
        gridOffset: { x: 0, y: 0 },
      })

      setOpen(false)
      form.reset()
    } catch (error) {
      console.error("Upload pipeline failed:", error)
    }
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        setOpen(isOpen)
        if (!isOpen) form.reset()
      }}
    >
      <DialogTrigger
        render={
          <div
            className={clsx(
              "fixed right-6 bottom-6 z-50 flex cursor-pointer justify-center md:right-8 md:bottom-8 md:left-auto",
              "transition-all duration-500 ease-out",
              isVisible
                ? "translate-y-0 opacity-100"
                : "pointer-events-none translate-y-24 opacity-0"
            )}
          />
        }
      >
        <Button
          id="floating-create-btn"
          className="w-full gap-2 p-6 shadow-lg md:size-14 md:w-auto md:rounded-full"
          tabIndex={-1}
        >
          <Plus className="size-5 md:size-6" />
          <span className="font-semibold md:hidden">Create a Scene</span>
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
              render={({ field: { value, onChange }, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel>Background Image</FieldLabel>
                  <ImageDropzone
                    value={value as File | undefined}
                    onChange={onChange}
                    isInvalid={fieldState.invalid}
                  />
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
                  {fieldState.invalid && (
                    <FieldError errors={[fieldState.error]} />
                  )}
                </Field>
              )}
            />
          </FieldGroup>

          <DialogFooter className="pt-6">
            <DialogClose
              render={
                <Button type="button" variant="outline" />
              }
            >
              Cancel
            </DialogClose>
            <Button type="submit">Save Changes</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default CreateSceneDialog
