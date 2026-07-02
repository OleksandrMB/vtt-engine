import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import type { z } from "zod"
import type { signinSchema, signupSchema } from "@vtt/shared"
import { fetchWithAuth } from "@/lib/api"

type User = {
  id: string
  email: string
  userName: string
}

export function useAuth() {
  const queryClient = useQueryClient()

  const { data: user, isLoading: isUserLoading } = useQuery<User | null>({
    queryKey: ["authUser"],
    queryFn: async () => {
      try {
        const data = await fetchWithAuth<{ user: User }>("/api/auth/me")
        return data.user
      } catch (error) {
        return null // If 401 Unauthorized
      }
    },
    retry: false,
    staleTime: 1000 * 60 * 5, // 5 min
  })

  // Sign In Mutation
  const signInMutation = useMutation({
    mutationFn: (credentials: z.infer<typeof signinSchema>) =>
      fetchWithAuth<{ user: User }>("/api/auth/signin", {
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    onSuccess: (data) => {
      // Update the cache
      queryClient.setQueryData(["authUser"], data.user)
    },
  })

  // Sign Up Mutation
  const signUpMutation = useMutation({
    mutationFn: (credentials: z.infer<typeof signupSchema>) =>
      fetchWithAuth<{ user: User }>("/api/auth/signup", {
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(["authUser"], data.user)
    },
  })

  // Sign Out Mutation
  const signOutMutation = useMutation({
    mutationFn: () => fetchWithAuth("/api/auth/signout", { method: "POST" }),
    onSuccess: () => {
      // Clear the cache
      queryClient.setQueryData(["authUser"], null)
    },
  })

  return {
    user,
    isAuthenticated: !!user,
    isLoading:
      isUserLoading || signInMutation.isPending || signUpMutation.isPending,
    error: signInMutation.error || signUpMutation.error,
    signIn: signInMutation.mutateAsync,
    signUp: signUpMutation.mutateAsync,
    signOut: signOutMutation.mutateAsync,
  }
}
