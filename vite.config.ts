import { defineConfig } from 'vite';
import react from '@vitejs/plugin-react';
import { cloudflare } from '@cloudflare/vite-plugin';
export default defineConfig({
  plugins: [react(), cloudflare()],
  resolve: { dedupe: ['react', 'react-dom'] },
  environments: { client: { build: { rollupOptions: { input: { editor: 'index.html', guest: 'guest.html' } } } }, wedding_invitation_builder: { optimizeDeps: { include: ['react', 'react-dom/server', 'react/jsx-runtime'] } } },
  server: { port: 5173, strictPort: true },
});
