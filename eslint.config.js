import js from "@eslint/js";
import reactHooks from "eslint-plugin-react-hooks";
import { defineConfig, globalIgnores } from "eslint/config";
import globals from "globals";
import tseslint from "typescript-eslint";

// Folder boundaries are described in doc/architecture.md.
const outsideCore = {
  regex: "(^|/)(content|editor|render|strings|ui|save|main)(/|\\.|$)",
  message: "core must not import from other folders.",
};
const outsideContent = {
  regex: "(^|/)(editor|render|strings|ui|save|main)(/|\\.|$)",
  message: "content may import only from core.",
};
const packages = {
  regex: "^[^.]",
  message: "core and content must not depend on packages.",
};

export default defineConfig(
  globalIgnores(["dist", "coverage"]),
  js.configs.recommended,
  tseslint.configs.strict,
  {
    files: ["src/**/*.{ts,tsx}"],
    extends: [reactHooks.configs.flat.recommended],
    languageOptions: { globals: globals.browser },
  },
  {
    files: ["src/core/**/*.ts"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [outsideCore, packages] }],
      // Runs must be repeatable, and core must work without a browser.
      "no-restricted-globals": [
        "error",
        "window",
        "document",
        "localStorage",
        "performance",
        "crypto",
        "Date",
      ],
      "no-restricted-properties": [
        "error",
        { object: "Math", property: "random" },
      ],
    },
  },
  {
    files: ["src/content/**/*.ts"],
    rules: {
      "no-restricted-imports": [
        "error",
        { patterns: [outsideContent, packages] },
      ],
    },
  },
  {
    // Tests may import Vitest, but still respect the folder boundaries.
    files: ["src/core/**/*.test.ts"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [outsideCore] }],
    },
  },
  {
    files: ["src/content/**/*.test.ts"],
    rules: {
      "no-restricted-imports": ["error", { patterns: [outsideContent] }],
    },
  },
);
