import type { Config } from "jest";
import nextJest from "next/jest.js";

const createJestConfig = nextJest({ dir: "./" });

const config: Config = {
  coverageProvider: "v8",
  testEnvironment: "jsdom",
  setupFilesAfterEnv: ["<rootDir>/jest.setup.ts"],
  // El alias "@/..." de tsconfig.json, para que jest.mock("@/...") lo entienda
  moduleNameMapper: { "^@/(.*)$": "<rootDir>/$1" },
  // Los tests de e2e/ son de Playwright, no de Jest
  testPathIgnorePatterns: ["<rootDir>/e2e/"],
  // Todo nuestro código cuenta, aunque no tenga test; components/ui es de shadcn
  collectCoverageFrom: ["{lib,components}/**/*.{ts,tsx}", "!components/ui/**"],
  // Si la cobertura baja de esto, `pnpm test:coverage` falla (y el pipeline también)
  coverageThreshold: {
    global: { lines: 50 },
  },
};

export default createJestConfig(config);