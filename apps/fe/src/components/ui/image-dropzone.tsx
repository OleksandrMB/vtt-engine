import * as React from "react"
import { UploadCloud, Image as ImageIcon } from "lucide-react"
import { cn } from "@/lib/utils"

interface ImageDropzoneProps {
  value?: File
  onChange: (file?: File) => void
  isInvalid?: boolean
}

export function ImageDropzone({
  value,
  onChange,
  isInvalid,
}: ImageDropzoneProps) {
  const [isDragging, setIsDragging] = React.useState(false)
  const hiddenInputRef = React.useRef<HTMLInputElement>(null)

  // Prevent default browser behavior (opening the file)
  const handleDragOver = React.useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(true)
    },
    []
  )

  const handleDragLeave = React.useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)
    },
    []
  )

  const handleDrop = React.useCallback(
    (e: React.DragEvent<HTMLDivElement>) => {
      e.preventDefault()
      e.stopPropagation()
      setIsDragging(false)

      const file = e.dataTransfer.files?.[0]
      if (file && file.type.startsWith("image/")) {
        onChange(file)
      }
    },
    [onChange]
  )

  const handleClick = () => {
    hiddenInputRef.current?.click()
  }

  const handleKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === "Enter" || e.key === " ") {
      e.preventDefault()
      handleClick()
    }
  }

  return (
    <>
      <div
        role="button"
        tabIndex={0}
        onClick={handleClick}
        onKeyDown={handleKeyDown}
        onDragOver={handleDragOver}
        onDragLeave={handleDragLeave}
        onDrop={handleDrop}
        className={cn(
          "mt-1 flex cursor-pointer flex-col items-center justify-center gap-3 rounded-lg border-2 border-dashed px-6 py-8 text-center transition-colors focus-visible:ring-1 focus-visible:ring-ring focus-visible:outline-none",
          isDragging
            ? "border-primary bg-primary/5"
            : "border-muted-foreground/25 bg-muted/20 hover:bg-muted/50",
          isInvalid &&
            "border-destructive bg-destructive/5 hover:bg-destructive/10"
        )}
      >
        {value ? (
          <>
            <div className="flex size-10 items-center justify-center rounded-full bg-primary/10">
              <ImageIcon className="size-5 text-primary" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                {value.name}
              </p>
              <p className="text-xs text-muted-foreground">
                Click or drag to change picture
              </p>
            </div>
          </>
        ) : (
          <>
            <div className="flex size-10 items-center justify-center rounded-full bg-muted">
              <UploadCloud className="size-5 text-muted-foreground" />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium text-foreground">
                Click to upload or drag and drop
              </p>
              <p className="text-xs text-muted-foreground">
                PNG, JPG, or WEBP (max. 5MB)
              </p>
            </div>
          </>
        )}
      </div>

      <input
        type="file"
        accept="image/*"
        className="hidden"
        ref={hiddenInputRef}
        // The key forces the input to clear its internal value when the form resets
        key={value === undefined ? "empty" : "has-file"}
        onChange={(e) => {
          const file = e.target.files?.[0]
          if (file) onChange(file)
        }}
      />
    </>
  )
}
