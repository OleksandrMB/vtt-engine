import { Map, AlertCircle } from "lucide-react"

export const SceneSkeleton = () => (
  <div className="h-[340px] w-full animate-pulse rounded-xl border border-border bg-muted/60" />
)

export const SceneEmptyState = () => (
  <div className="col-span-full flex min-h-[320px] flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border bg-card text-center shadow-sm">
    <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-primary/10">
      <Map className="size-6 text-primary" />
    </div>
    <h3 className="text-lg font-semibold text-foreground">No scenes created</h3>
    <p className="mt-2 max-w-sm text-sm text-muted-foreground">
      You haven't added any scenes to this game yet. Create your first
      environment to get started.
    </p>
  </div>
)

export const SceneErrorState = () => (
  <div className="col-span-full flex min-h-[320px] flex-col items-center justify-center rounded-2xl border border-destructive/20 bg-destructive/5 text-center shadow-sm">
    <div className="mb-4 flex size-12 items-center justify-center rounded-full bg-destructive/20">
      <AlertCircle className="size-6 text-destructive" />
    </div>
    <h3 className="text-lg font-semibold text-destructive">
      Failed to load scenes
    </h3>
    <p className="mt-2 text-sm text-destructive/80">
      There was a problem connecting to the server. Please try again.
    </p>
  </div>
)
