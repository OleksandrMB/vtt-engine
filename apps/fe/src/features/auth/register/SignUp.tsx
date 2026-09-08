import { Controller, useForm } from "react-hook-form"
import { zodResolver } from "@hookform/resolvers/zod"
import * as z from "zod"

import { Button, buttonVariants } from "@/components/ui/button"
import {
  Card,
  CardContent,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card"
import {
  Field,
  FieldError,
  FieldGroup,
  FieldLabel,
} from "@/components/ui/field"
import { Input } from "@/components/ui/input"
import { useAuth } from "../hooks/useAuth"

const registerSchema = z.object({
  userName: z
    .string()
    .min(2, "Your name should contain more than 2 characters"),
  email: z.email("Enter valid email"),
  password: z.string().min(8, "Password should contain more than 8 symbols"),
})

type RegisterFormData = z.infer<typeof registerSchema>

export default function SignUp() {
  const { signUp, error, isLoading } = useAuth()

  const form = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
    defaultValues: {
      userName: "",
      email: "",
      password: "",
    },
  })

  const onSubmit = async (data: RegisterFormData) => {
    try {
      await signUp(data)
    } catch (err) {
      console.error("Login failed", err)
    }
  }

  return (
    <div className="flex min-h-dvh flex-col justify-center bg-background sm:items-center">
      <Card className="w-full max-w-md rounded-none border-0 bg-transparent shadow-none ring-0 outline-none sm:rounded-xl sm:border sm:border-border sm:bg-card sm:shadow-md">
        <CardHeader>
          <CardTitle className="text-3xl font-bold tracking-tight sm:text-2xl">
            Create an account
          </CardTitle>
          <p className="text-sm text-muted-foreground">
            Enter your details below to get started.
          </p>
        </CardHeader>

        <CardContent className="px-6 sm:p-6 sm:pt-0">
          <form id="register-form" onSubmit={form.handleSubmit(onSubmit)}>
            <FieldGroup>
              <Controller
                name="userName"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="name">Name</FieldLabel>
                    <Input
                      {...field}
                      id="name"
                      placeholder="John Johnson"
                      aria-invalid={fieldState.invalid}
                      className="h-11 bg-background sm:bg-transparent"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="email"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="email">Email</FieldLabel>
                    <Input
                      {...field}
                      id="email"
                      type="email"
                      placeholder="john@example.com"
                      aria-invalid={fieldState.invalid}
                      className="h-11 bg-background sm:bg-transparent"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />

              <Controller
                name="password"
                control={form.control}
                render={({ field, fieldState }) => (
                  <Field data-invalid={fieldState.invalid}>
                    <FieldLabel htmlFor="password">Password</FieldLabel>
                    <Input
                      {...field}
                      id="password"
                      type="password"
                      placeholder="••••••••"
                      aria-invalid={fieldState.invalid}
                      className="h-11 bg-background sm:bg-transparent"
                    />
                    {fieldState.invalid && (
                      <FieldError errors={[fieldState.error]} />
                    )}
                  </Field>
                )}
              />
            </FieldGroup>
          </form>
        </CardContent>

        <CardFooter className="flex w-full flex-col gap-4 px-6 pt-4 pb-12 sm:items-center sm:justify-between sm:p-6 sm:pt-0">
          {error && (
            <p
              role="alert"
              className="w-full text-center text-sm text-destructive sm:text-left"
            >
              {error.message}
            </p>
          )}

          <Button
            disabled={isLoading}
            type="submit"
            form="register-form"
            className="h-12 w-full! text-base sm:h-10 sm:w-auto sm:text-sm"
          >
            Sign Up
          </Button>

          <div className="flex w-full flex-col items-center gap-2 pt-3 pb-2 text-center sm:hidden">
            <p className="text-center text-sm font-normal text-muted-foreground">
              Already a member?
            </p>
            <a
              href="/login"
              className={
                (buttonVariants({ variant: "outline", size: "sm" }),
                "h-12 w-full justify-center")
              }
            >
              Log In
            </a>
          </div>

          <div className="hidden sm:block">
            <a
              href="/login"
              className={
                (buttonVariants({ variant: "link", size: "sm" }),
                "h-auto justify-start p-0 text-sm font-normal text-muted-foreground hover:text-primary")
              }
            >
              Already signed up?{" "}
              <span className="ml-1 font-semibold text-primary underline underline-offset-4">
                Log in
              </span>
            </a>
          </div>
        </CardFooter>
      </Card>
    </div>
  )
}
