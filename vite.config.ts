import { defineConfig } from "vite";
import react from "@vitejs/plugin-react";

// `base` controls the public path the app is served under.
// - dev/preview: "/" (default).
// - production (GitHub Pages project site): set VITE_BASE, e.g. "/recipe-parachute/",
//   so asset URLs and the OAuth redirect URI (derived from import.meta.env.BASE_URL)
//   resolve correctly under the subpath.
export default defineConfig(({ command }) => ({
  base: command === "build" ? process.env.VITE_BASE ?? "/recipe-parachute/" : "/",
  plugins: [react()],
}));
