import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// `base: "./"` keeps asset URLs relative so the build can be served from a
// subpath (e.g. GitHub Pages project page) as well as a domain root.
export default defineConfig({
  base: "./",
  plugins: [react()],
});
