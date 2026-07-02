import { queryOptions, useQuery } from "@tanstack/react-query"

export type CurrentUser = {
  id: string
  email: string
  userName: string
}

export const currentUserQueryOptions = queryOptions({
  queryKey: ["auth", "me"],
  queryFn: async (): Promise<CurrentUser | null> => {
    const res = await fetch("/api/auth/me", { credentials: "include" })
    if (res.status === 401) return null
    if (!res.ok) throw new Error("Failed to fetch user")
    const { user } = await res.json()
    return user
  },
  staleTime: 5 * 60 * 1000,
  retry: false,
})

export const useCurrentUser = () => useQuery(currentUserQueryOptions)
