import { defineConfig } from "vite";
// Hosted on GitHub Pages at https://mofofk.github.io/keel/
export default defineConfig({ base: "/keel/", build: { target: "es2022", chunkSizeWarningLimit: 1200 } });
