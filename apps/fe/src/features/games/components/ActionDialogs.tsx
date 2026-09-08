import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogOverlay,
  AlertDialogPortal,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog"
import {
  Dialog,
  DialogPortal,
  DialogOverlay,
  DialogContent,
  DialogTitle,
  DialogDescription,
  DialogClose,
} from "@/components/ui/dialog"
import { useEffect, useRef, useState } from "react"

type RenameDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  initialValue: string
  onRename: (newName: string) => void
}

export const RenameDialog = ({
  open,
  onOpenChange,
  initialValue,
  onRename,
}: RenameDialogProps) => {
  const [nameValue, setNameValue] = useState(initialValue)
  const [wasOpen, setWasOpen] = useState(open)
  const inputRef = useRef<HTMLInputElement>(null)

  // Reseed as the dialog opens. Doing this in an effect means rendering once
  // with the stale name and then again with the fresh one; adjusting state
  // during render lets React discard the first pass before it is committed.
  if (open !== wasOpen) {
    setWasOpen(open)
    if (open) setNameValue(initialValue)
  }

  useEffect(() => {
    if (!open) return
    requestAnimationFrame(() => inputRef.current?.select())
  }, [open])

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    const trimmed = nameValue.trim()

    if (trimmed && trimmed !== initialValue) {
      onRename(trimmed)
    }

    onOpenChange(false)
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogPortal>
        <DialogOverlay className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm" />

        <DialogContent className="fixed top-1/2 left-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-xl border border-white/12 bg-[#0f0f12] p-5 shadow-2xl shadow-black/60">
          <DialogTitle className="text-[15px] font-semibold text-white">
            Rename campaign
          </DialogTitle>

          <DialogDescription className="mt-1 text-[13px] text-white/50">
            Choose a new name for this campaign.
          </DialogDescription>

          <form onSubmit={handleSubmit}>
            <input
              ref={inputRef}
              value={nameValue}
              onChange={(e) => setNameValue(e.target.value)}
              maxLength={80}
              placeholder="Campaign name"
              className="mt-4 w-full rounded-lg border border-white/12 bg-white/5 px-3 py-2 text-[13px] text-white transition-colors outline-none focus:border-white/25 focus:bg-white/8"
            />

            <div className="mt-5 flex justify-end gap-2.5">
              <DialogClose className="rounded-lg border border-white/12 bg-white/5 px-3.5 py-2 text-[13px] font-medium text-white/70 transition-colors hover:bg-white/9 hover:text-white">
                Cancel
              </DialogClose>

              <button
                type="submit"
                disabled={!nameValue.trim()}
                className="rounded-lg bg-white/90 px-3.5 py-2 text-[13px] font-medium text-black transition-colors hover:bg-white disabled:cursor-not-allowed disabled:opacity-40"
              >
                Save
              </button>
            </div>
          </form>
        </DialogContent>
      </DialogPortal>
    </Dialog>
  )
}

type DeleteDialogProps = {
  open: boolean
  onOpenChange: (open: boolean) => void
  gameName: string
  onDelete: () => void
}

export const DeleteDialog = ({
  open,
  onOpenChange,
  gameName,
  onDelete,
}: DeleteDialogProps) => {
  return (
    <AlertDialog open={open} onOpenChange={onOpenChange}>
      <AlertDialogPortal>
        <AlertDialogOverlay className="fixed inset-0 z-50 bg-black/20 backdrop-blur-sm" />

        <AlertDialogContent className="fixed top-1/2 left-1/2 z-50 w-full max-w-sm -translate-x-1/2 -translate-y-1/2 rounded-xl border border-white/12 bg-[#0f0f12] p-5 shadow-2xl shadow-black/60">
          <AlertDialogTitle className="text-[15px] font-semibold text-white">
            Delete "{gameName}"?
          </AlertDialogTitle>

          <AlertDialogDescription className="mt-2 text-[13px] leading-relaxed text-white/50">
            This will permanently delete this campaign, including all its scenes
            and data. This action cannot be undone.
          </AlertDialogDescription>

          <div className="mt-5 flex justify-end gap-2.5">
            <AlertDialogCancel
              onClick={() => onOpenChange(false)}
              className="rounded-lg border border-white/12 bg-white/5 px-3.5 py-2 text-[13px] font-medium text-white/70 transition-colors hover:bg-white/9 hover:text-white"
            >
              Cancel
            </AlertDialogCancel>

            <AlertDialogAction
              onClick={() => {
                onDelete()
                onOpenChange(false)
              }}
              className="rounded-lg bg-red-500/90 px-3.5 py-2 text-[13px] font-medium text-white transition-colors hover:bg-red-500"
            >
              Delete
            </AlertDialogAction>
          </div>
        </AlertDialogContent>
      </AlertDialogPortal>
    </AlertDialog>
  )
}
