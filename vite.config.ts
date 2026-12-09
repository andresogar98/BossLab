import { defineConfig } from "vite";

export default defineConfig({
  build: {
    target: ["chrome87", "firefox78", "safari14"],
    assetsInlineLimit: 0,
  },
});
