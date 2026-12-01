// index.html is the app (a Design Component page); public/ holds its runtime (support.js, vendor/react*).
// On `make dev`, a .md under this folder opened with ?src= can be written back by Save / Auto-save (see server.mjs).
import { defineConfig } from 'vite';
import { mdHandler } from './server.mjs';

export default defineConfig({
  base: './', // works at any Pages path (https://<you>.github.io/faq/)
  plugins: [{ name: 'faq-save-back', apply: 'serve', configureServer: (server) => { server.middlewares.use(mdHandler(process.cwd())); } }],
});
