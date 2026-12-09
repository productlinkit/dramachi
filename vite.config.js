import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";
import { viteSingleFile } from "vite-plugin-singlefile";

// The build inlines JS and CSS into dist/index.html, so the app also opens straight from disk
// (file:///…/dist/index.html). Images stay in dist/img and load by relative path.
export default defineConfig({
  base: "./",
  plugins: [react(), viteSingleFile({ removeViteModuleLoader: true })],
  server: { open: true },
});
