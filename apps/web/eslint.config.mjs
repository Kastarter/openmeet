import { defineConfig, globalIgnores } from "eslint/config";
import nextVitals from "eslint-config-next/core-web-vitals";
import nextTs from "eslint-config-next/typescript";

const eslintConfig = defineConfig([
  ...nextVitals,
  ...nextTs,
  {
    // Known debt carried over from the imported codebase: existing components
    // set state in effects and mutate refs in ways the React Compiler rules
    // flag. Kept visible as warnings until those components are refactored.
    rules: {
      "react-hooks/set-state-in-effect": "warn",
      "react-hooks/immutability": "warn",
      "react-hooks/refs": "warn",
    },
  },
  // Override default ignores of eslint-config-next.
  globalIgnores([
    // Default ignores of eslint-config-next:
    ".next/**",
    // Second dev servers build into .next-<name> (NEXT_DIST_DIR in next.config.ts).
    ".next-*/**",
    "out/**",
    "build/**",
    "e2e/artifacts/**",
    "next-env.d.ts",
  ]),
]);

export default eslintConfig;
