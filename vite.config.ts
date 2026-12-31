import { readdirSync, readFileSync } from "node:fs";
import react from "@vitejs/plugin-react";
import type { Plugin } from "vite";
import { defineConfig } from "vitest/config";

/** Ships Blockly's images with the game, so it never loads them elsewhere. */
function blocklyMedia(): Plugin {
  const folder = "node_modules/blockly/media/";
  return {
    name: "blockly-media",
    generateBundle() {
      for (const file of readdirSync(folder)) {
        if (file.endsWith(".mp3")) continue; // The editor plays no sounds.
        this.emitFile({
          type: "asset",
          fileName: `blockly-media/${file}`,
          source: readFileSync(folder + file),
        });
      }
    },
  };
}

export default defineConfig({
  // Relative paths let the build run from any folder on a static host.
  base: "./",
  plugins: [react(), blocklyMedia()],
  server: { port: 5173, strictPort: true },
  build: {
    // Blockly is one large file, loaded separately from the game itself.
    chunkSizeWarningLimit: 800,
  },
  test: { include: ["src/**/*.test.{ts,tsx}"] },
});
