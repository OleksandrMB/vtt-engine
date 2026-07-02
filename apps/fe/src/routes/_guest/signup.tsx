import SignUp from "@/features/auth/register/SignUp"
import { createFileRoute } from "@tanstack/react-router"

export const Route = createFileRoute("/_guest/signup")({
  component: SignUpPage,
})

export function SignUpPage() {
  return <SignUp />
}
