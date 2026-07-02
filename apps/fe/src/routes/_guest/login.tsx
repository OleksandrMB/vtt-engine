import SignIn from "@/features/auth/login/SignIn"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_guest/login")({
  component: SignInPage,
})

function SignInPage() {
  return <SignIn />
}
