import { defineConfig } from "vitest/config"

// Scope collection to src/. `yarn build` emits to dist/, and without this a
// stale compiled copy of a test gets collected alongside its source and every
// test appears to run twice.
export default defineConfig({
  test: {
    environment: "node",
    include: ["src/**/*.test.ts"],
  },
})
