import { defineConfig } from "vite";

export default defineConfig({
  base: "/keel/",
  build: {
    target: "es2022",
    rolldownOptions: { input: { onyx: "index.html", mainnet: "mainnet/index.html" } },
  },
});
