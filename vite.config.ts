import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative base: with hash routing the build works on any static host or sub-path.
export default defineConfig({
  base: './',
  plugins: [react()],
});
