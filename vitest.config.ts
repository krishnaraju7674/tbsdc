import { defineConfig } from "vitest/config"
export default defineConfig({
  resolve: { alias: { "@": process.cwd().replaceAll("\\", "/") } },
  test: { include: ["tests/*.test.ts"], testTimeout: 30000, hookTimeout: 30000 },
})
