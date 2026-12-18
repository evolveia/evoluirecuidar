import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import { defineConfig, type Plugin } from 'vite';
import {
  applyOpenGraphMetaToHtml,
  resolveOriginFromEnv,
} from './src/utils/openGraphMeta.ts';

function openGraphMetaPlugin(): Plugin {
  return {
    name: 'open-graph-meta',
    transformIndexHtml(html) {
      return applyOpenGraphMetaToHtml(html, resolveOriginFromEnv(process.env));
    },
  };
}

export default defineConfig(() => {
  return {
    plugins: [react(), tailwindcss(), openGraphMetaPlugin()],
    resolve: {
      alias: {
        '@': path.resolve(import.meta.dirname, '.'),
      },
    },
    server: {
      hmr: process.env.DISABLE_HMR !== 'true',
      watch: process.env.DISABLE_HMR === 'true' ? null : {},
    },
  };
});
