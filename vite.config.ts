import { defineConfig } from 'vite'
import react from '@vitejs/plugin-react'

// Vite is the tool that compiles and serves our project during development.
// defineConfig gives us TypeScript autocomplete when writing configuration.
// The react() plugin teaches Vite how to understand JSX (the HTML-like syntax in React).
export default defineConfig({
  plugins: [react()],
})
