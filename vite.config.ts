import tailwindcss from '@tailwindcss/vite';
import react from '@vitejs/plugin-react';
import path from 'path';
import {defineConfig, type Plugin} from 'vite';

function resolveSiteOrigin(): string {
  const explicit = process.env.VITE_SITE_URL?.trim();
  if (explicit) {
    return explicit.replace(/\/+$/, '');
  }
  const vercelProd = process.env.VERCEL_PROJECT_PRODUCTION_URL?.trim();
  if (vercelProd) {
    return `https://${vercelProd.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  }
  const vercelPreview = process.env.VERCEL_URL?.trim();
  if (vercelPreview) {
    return `https://${vercelPreview.replace(/^https?:\/\//, '').replace(/\/+$/, '')}`;
  }
  const appUrl = process.env.APP_URL?.trim();
  if (appUrl && !appUrl.includes('MY_APP_URL')) {
    return appUrl.replace(/\/+$/, '');
  }
  return '';
}

function openGraphMetaPlugin(): Plugin {
  return {
    name: 'open-graph-meta',
    transformIndexHtml(html) {
      const origin = resolveSiteOrigin();
      const ogImageUrl =
        'https://raw.githubusercontent.com/evolveia/evoluirecuidar/refs/heads/main/public/images/og-evoluir-e-cuidar.png';
      const canonicalUrl = origin ? `${origin}/` : '/';

      return html
        .replaceAll('__OG_IMAGE_URL__', ogImageUrl)
        .replaceAll('__CANONICAL_URL__', canonicalUrl);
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
