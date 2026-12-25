import { fileURLToPath } from "node:url";
import { defineConfig } from "vitest/config";

const vitestConfig = defineConfig({
  resolve: {
    alias: {
      "@": fileURLToPath(new URL(".", import.meta.url)),
    },
  },
  test: {
    coverage: {
      include: ["{app,components,data,hooks,lib}/**/*.{ts,tsx}"],
      exclude: ["**/*.test.{ts,tsx}"],
      reporter: ["text", "text-summary", "json-summary"],
      // the PR report needs the numbers most when a test fails
      reportOnFailure: true,
      // A little under today's numbers: CI fails if coverage really drops.
      thresholds: { statements: 90, branches: 85, functions: 90, lines: 90 },
    },
  },
});

export default vitestConfig;
