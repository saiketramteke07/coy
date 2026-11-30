import { defineConfig } from "vitest/config";

export default defineConfig({
  test: {
    environment: "node",
  },
  resolve: {
    conditions: ["node"],
  },
  esbuild: {
    target: "node18",
  },
});
