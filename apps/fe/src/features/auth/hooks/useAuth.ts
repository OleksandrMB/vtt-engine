import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query"
import { z } from "zod"
import { signinSchema, signupSchema, PublicUserSchema } from "@vtt/shared"
import { fetchWithAuth, ApiError } from "@/lib/api"

const AuthUserResponseSchema = z.object({ user: PublicUserSchema })

export function useAuth() {
  const queryClient = useQueryClient()

  const { data: user, isLoading: isUserLoading } = useQuery({
    queryKey: ["authUser"],
    queryFn: async () => {
      try {
        const data = await fetchWithAuth("/api/auth/me", AuthUserResponseSchema)
        return data.user
      } catch (error) {
        if (error instanceof ApiError && error.status === 401) return null
        throw error
      }
    },
    retry: false,
    staleTime: 1000 * 60 * 5,
  })

  const signInMutation = useMutation({
    mutationFn: (credentials: z.infer<typeof signinSchema>) =>
      fetchWithAuth("/api/auth/signin", AuthUserResponseSchema, {
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(["authUser"], data.user)
    },
  })

  const signUpMutation = useMutation({
    mutationFn: (credentials: z.infer<typeof signupSchema>) =>
      fetchWithAuth("/api/auth/signup", AuthUserResponseSchema, {
        method: "POST",
        body: JSON.stringify(credentials),
      }),
    onSuccess: (data) => {
      queryClient.setQueryData(["authUser"], data.user)
    },
  })

  const signOutMutation = useMutation({
    mutationFn: () =>
      fetchWithAuth("/api/auth/signout", z.object({ success: z.boolean() }), {
        method: "POST",
      }),
    onSuccess: () => {
      queryClient.setQueryData(["authUser"], null)
    },
  })

  return {
    user,
    isAuthenticated: !!user,
    isLoading:
      isUserLoading || signInMutation.isPending || signUpMutation.isPending,
    error:
      signInMutation.error || signUpMutation.error || signOutMutation.error,
    signIn: signInMutation.mutateAsync,
    signUp: signUpMutation.mutateAsync,
    signOut: signOutMutation.mutateAsync,
  }
}
