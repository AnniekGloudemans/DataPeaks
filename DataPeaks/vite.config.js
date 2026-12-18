import { defineConfig } from 'vite'
import react, { reactCompilerPreset } from '@vitejs/plugin-react'
import babel from '@rolldown/plugin-babel'

// https://vite.dev/config/
export default defineConfig(({ command, isPreview }) => ({
  // The published site lives at https://anniekgloudemans.github.io/DataPeaks/.
  // Change this to '/' when the site moves to its own domain (e.g. datapeaks.com).
  // The dev server keeps using '/' so http://localhost:5173/ keeps working;
  // `npm run preview` uses the published path, like the real site.
  base: command === 'build' || isPreview ? '/DataPeaks/' : '/',
  plugins: [
    react(),
    babel({ presets: [reactCompilerPreset()] })
  ],
}))
