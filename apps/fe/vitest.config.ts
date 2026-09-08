import path from "path"
import { defineConfig } from "vitest/config"

// Deliberately separate from vite.config.ts: the app config runs the TanStack
// Router codegen plugin, which has no business executing during a unit run.
export default defineConfig({
  resolve: {
    alias: {
      "@": path.resolve(__dirname, "./src"),
    },
  },
  test: {
    environment: "node",
    include: ["src/**/*.test.ts", "src/**/*.test.tsx"],
  },
})
