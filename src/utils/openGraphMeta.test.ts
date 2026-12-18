import test from 'node:test';
import assert from 'node:assert/strict';
import {
  OG_IMAGE_PATH,
  applyOpenGraphMetaToHtml,
  resolveOriginFromEnv,
  resolveOriginFromRequest,
} from './openGraphMeta';

test('resolveOriginFromEnv prioritizes explicit VITE_SITE_URL over platform fallbacks', () => {
  assert.equal(
    resolveOriginFromEnv({
      VITE_SITE_URL: 'https://clinicaevoluirecuidar.com.br/',
      APP_URL: 'https://ais-dev-example.run.app',
    }),
    'https://clinicaevoluirecuidar.com.br'
  );

  assert.equal(
    resolveOriginFromEnv({
      VERCEL_PROJECT_PRODUCTION_URL: 'clinicaevoluirecuidar.vercel.app',
    }),
    'https://clinicaevoluirecuidar.vercel.app'
  );
});

test('resolveOriginFromRequest uses live public host when sharing or deployed', () => {
  const origin = resolveOriginFromRequest(
    {
      'x-forwarded-host': 'ais-pre-vdupryz635kzpruqlkh6gz-277512564730.us-west2.run.app',
      'x-forwarded-proto': 'https',
      host: 'localhost:3000',
    },
    {
      APP_URL: 'https://ais-dev-vdupryz635kzpruqlkh6gz-277512564730.us-west2.run.app',
    }
  );

  assert.equal(
    origin,
    'https://ais-pre-vdupryz635kzpruqlkh6gz-277512564730.us-west2.run.app'
  );
});

test('resolveOriginFromRequest falls back to APP_URL on local loopback requests', () => {
  const origin = resolveOriginFromRequest(
    { host: 'localhost:3000' },
    { APP_URL: 'https://ais-dev-vdupryz635kzpruqlkh6gz-277512564730.us-west2.run.app' }
  );

  assert.equal(
    origin,
    'https://ais-dev-vdupryz635kzpruqlkh6gz-277512564730.us-west2.run.app'
  );
});

test('applyOpenGraphMetaToHtml injects and rewrites og-evoluir-e-cuidar.png and canonical URLs', () => {
  const template = [
    '<link rel="canonical" href="__CANONICAL_URL__" />',
    '<meta property="og:url" content="__CANONICAL_URL__" />',
    '<meta property="og:image" content="__OG_IMAGE_URL__" />',
    '<meta property="og:image:secure_url" content="__OG_IMAGE_URL__" />',
    '<meta name="twitter:image" content="__OG_IMAGE_URL__" />',
    '{"url": "__CANONICAL_URL__", "image": "__OG_IMAGE_URL__"}',
  ].join('\n');

  const firstPass = applyOpenGraphMetaToHtml(template, 'https://ais-dev.example.run.app');
  assert.match(firstPass, new RegExp(`https://ais-dev\\.example\\.run\\.app${OG_IMAGE_PATH}`));

  const sharedPass = applyOpenGraphMetaToHtml(firstPass, 'https://ais-pre.example.run.app');
  assert.ok(!sharedPass.includes('ais-dev.example.run.app'));
  assert.ok(sharedPass.includes(`content="https://ais-pre.example.run.app${OG_IMAGE_PATH}"`));
  assert.ok(sharedPass.includes(`"image": "https://ais-pre.example.run.app${OG_IMAGE_PATH}"`));
  assert.ok(sharedPass.includes('<link rel="canonical" href="https://ais-pre.example.run.app/" />'));
  assert.ok(sharedPass.includes('<meta property="og:url" content="https://ais-pre.example.run.app/" />'));
});
