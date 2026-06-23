import { Outlet, createRootRoute } from "@tanstack/react-router"
import SideRays from "@/components/ui/side-rays"

export const Route = createRootRoute({
  component: RootComponent,
})

function RootComponent() {
  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-slate-950 text-slate-50">
      <div className="pointer-events-none absolute inset-0 z-0">
        <SideRays
          speed={2.5}
          rayColor1="#EAB308"
          rayColor2="#96c8ff"
          intensity={2}
          spread={2}
          origin="top-right"
          tilt={0}
          saturation={1.5}
          blend={0.75}
          falloff={1.6}
          opacity={1}
        />
      </div>

      {/* 3. Content Layer:
        'relative z-10' pulls your actual app content to the front, over the rays.
      */}
      <div className="relative z-10 flex min-h-screen flex-col">
        <Outlet />
      </div>
    </div>
  )
}
