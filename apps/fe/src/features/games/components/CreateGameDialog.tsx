import { useRef } from "react"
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
import type { CreateGamePayload } from "@vtt/shared"

const gameSchema = z.object({
  name: z.string().min(1, "Campaign name is required"),
  imageFile: z.any().optional(),
})

type GameFormInput = z.input<typeof gameSchema>
type GameFormOutput = z.output<typeof gameSchema>

interface CreateGameDialogProps {
  onCreate: (payload: CreateGamePayload) => void
  open: boolean
  onOpenChange: (open: boolean) => void
  isVisible?: boolean
}

const CreateGameDialog = ({
  onCreate,
  open,
  onOpenChange,
  isVisible = true,
}: CreateGameDialogProps) => {
  const dialogCloseRef = useRef<HTMLButtonElement>(null)

  const form = useForm<GameFormInput, unknown, GameFormOutput>({
    resolver: zodResolver(gameSchema),
    mode: "onSubmit",
    defaultValues: {
      name: "",
      imageFile: undefined,
    },
  })

  const onSubmit = (data: GameFormOutput) => {
    const imageUrl = data.imageFile
      ? URL.createObjectURL(data.imageFile as File)
      : ""

    onCreate({
      name: data.name,
      imageUrl,
    })

    dialogCloseRef.current?.click()
  }

  return (
    <Dialog
      open={open}
      onOpenChange={(isOpen) => {
        onOpenChange(isOpen)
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
          id="floating-create-game-btn"
          className="w-full gap-2 p-6 shadow-lg md:size-14 md:w-auto md:rounded-full"
          tabIndex={-1}
        >
          <Plus className="size-5 md:size-6" />
          <span className="font-semibold md:hidden">New Campaign</span>
        </Button>
      </DialogTrigger>

      <DialogContent>
        <form onSubmit={form.handleSubmit(onSubmit)}>
          <DialogHeader className="pb-6">
            <DialogTitle>New Campaign</DialogTitle>
          </DialogHeader>

          <FieldGroup>
            <Controller
              name="name"
              control={form.control}
              render={({ field, fieldState }) => (
                <Field data-invalid={fieldState.invalid}>
                  <FieldLabel htmlFor="name">Campaign Name</FieldLabel>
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
                  <FieldLabel>Cover Image (optional)</FieldLabel>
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
          </FieldGroup>

          <DialogFooter className="pt-6">
            <DialogClose
              render={
                <Button type="button" variant="outline" ref={dialogCloseRef} />
              }
            >
              Cancel
            </DialogClose>
            <Button type="submit">Create Campaign</Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  )
}

export default CreateGameDialog
