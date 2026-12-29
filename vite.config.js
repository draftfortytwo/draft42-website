import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';

// Relative addresses, so the build works at a domain root and under github.io/<repository>/ alike.
export default defineConfig({ base: './', plugins: [react()] });
