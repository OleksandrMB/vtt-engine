import { Outlet, createFileRoute, redirect } from "@tanstack/react-router"
import { currentUserQueryOptions } from "@/features/auth/hooks/useCurrentUser"

export const Route = createFileRoute("/_guest")({
  beforeLoad: async ({ context }) => {
    const user = await context.queryClient.ensureQueryData(
      currentUserQueryOptions
    )
    if (user) throw redirect({ to: "/" })
  },
  component: () => <Outlet />,
})
