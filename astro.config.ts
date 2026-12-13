import { defineConfig } from "astro/config";

export default defineConfig({
  site: "https://yori-project.github.io",
  output: "static",
  devToolbar: { enabled: false },
  build: {
    assets: "assets",
  },
});
