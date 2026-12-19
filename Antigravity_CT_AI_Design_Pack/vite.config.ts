import fs from 'node:fs';
import path from 'node:path';
import { fileURLToPath } from 'node:url';
import react from '@vitejs/plugin-react';
import { defineConfig, type Plugin } from 'vite';

const __dirname = path.dirname(fileURLToPath(import.meta.url));

/**
 * Emits a same-origin `dist/offline-manifest.json` listing all built static assets
 * so the opt-in Service Worker can precache every JS chunk, CSS, font and SVG cleanly.
 */
function offlineManifestPlugin(): Plugin {
  return {
    name: 'ct-quest-offline-manifest',
    closeBundle() {
      const distDir = path.resolve(__dirname, 'dist');
      if (!fs.existsSync(distDir)) return;
      const assets = new Set<string>(['./', './index.html', './manifest.webmanifest']);
      const walk = (dir: string, relBase: string) => {
        for (const entry of fs.readdirSync(dir, { withFileTypes: true })) {
          const full = path.join(dir, entry.name);
          const rel = `${relBase}${entry.name}`;
          if (entry.isDirectory()) {
            walk(full, `${rel}/`);
          } else if (entry.name !== 'offline-manifest.json' && entry.name !== 'sw.js') {
            assets.add(`./${rel}`);
          }
        }
      };
      walk(distDir, '');
      const manifest = {
        buildId: new Date().toISOString(),
        assets: Array.from(assets).sort(),
      };
      fs.writeFileSync(
        path.join(distDir, 'offline-manifest.json'),
        `${JSON.stringify(manifest, null, 2)}\n`,
        'utf8',
      );
    },
  };
}

export default defineConfig({
  base: './',
  plugins: [react(), offlineManifestPlugin()],
  resolve: {
    alias: {
      '@': path.resolve(__dirname, 'src'),
      '@content': path.resolve(__dirname, 'content'),
    },
  },
  build: {
    outDir: 'dist',
    sourcemap: false,
    target: 'es2020',
    rollupOptions: {
      output: {
        manualChunks(id) {
          if (id.includes('node_modules/react') || id.includes('node_modules/react-router')) {
            return 'react-vendor';
          }
          if (
            id.includes('node_modules/lucide-react') ||
            id.includes('node_modules/@fortawesome')
          ) {
            return 'icons-vendor';
          }
          if (id.includes('/src/data/missions/g3/')) {
            return 'missions-g3';
          }
          if (id.includes('/src/data/missions/g4/')) {
            return 'missions-g4';
          }
          if (id.includes('/src/data/missions/g5/')) {
            return 'missions-g5';
          }
          if (id.includes('/src/data/missions/g6/')) {
            return 'missions-g6';
          }
          return undefined;
        },
      },
    },
  },
});
