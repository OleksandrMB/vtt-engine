import { z } from "zod"

export class ApiError extends Error {
  status: number
  details?: unknown

  constructor(message: string, status: number, details?: unknown) {
    super(message)
    this.name = "ApiError"
    this.status = status
    this.details = details
  }
}

export async function fetchWithAuth<T extends z.ZodType>(
  url: string,
  schema: T,
  options?: RequestInit
): Promise<z.infer<T>> {
  const response = await fetch(url, {
    ...options,
    headers: {
      "Content-Type": "application/json",
      ...options?.headers,
    },
    credentials: "include",
  })

  const json = await response.json().catch(() => null)

  if (!response.ok) {
    if (json?.details) console.error("Validation details:", json.details)
    throw new ApiError(
      json?.message || json?.error || `Request failed (${response.status})`,
      response.status,
      json?.details
    )
  }

  const parsed = schema.safeParse(json)
  if (!parsed.success) {
    console.error("Response failed schema validation:", parsed.error)
    throw new Error("Server returned an unexpected response shape")
  }
  return parsed.data
}
