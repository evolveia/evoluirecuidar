import test from 'node:test';
import assert from 'node:assert/strict';
import { buildGoogleMapsDirectionsUrl, buildGoogleMapsEmbedUrl } from './maps';

test('buildGoogleMapsEmbedUrl builds keyless satellite + traffic embed URL for shopping unit', () => {
  const url = buildGoogleMapsEmbedUrl({
    query: 'Shopping Metrópole Ananindeua, Rod. BR-316, Km 4, Coqueiro, Ananindeua - PA',
    viewType: 'satellite',
    showTraffic: true,
    zoom: 16,
  });

  const parsed = new URL(url);
  assert.equal(parsed.origin + parsed.pathname, 'https://maps.google.com/maps');
  assert.equal(parsed.searchParams.get('t'), 'h');
  assert.equal(parsed.searchParams.get('layer'), 't');
  assert.equal(parsed.searchParams.get('output'), 'embed');
  assert.equal(parsed.searchParams.get('z'), '16');
  assert.equal(parsed.searchParams.get('hl'), 'pt-BR');
  assert.equal(parsed.searchParams.get('key'), null);
});

test('buildGoogleMapsEmbedUrl switches to roadmap and disables traffic when toggled', () => {
  const url = buildGoogleMapsEmbedUrl({
    query: 'Shopping Bosque Grão-Pará, Belém - PA',
    viewType: 'roadmap',
    showTraffic: false,
    zoom: 11,
  });

  const parsed = new URL(url);
  assert.equal(parsed.searchParams.get('t'), 'm');
  assert.equal(parsed.searchParams.get('layer'), null);
  assert.equal(parsed.searchParams.get('z'), '11');
});

test('buildGoogleMapsDirectionsUrl encodes destination for Boulevard Shopping Belém', () => {
  const url = buildGoogleMapsDirectionsUrl('Boulevard Shopping Belém, Av. Visconde de Souza Franco, 776, Reduto, Belém - PA');
  const parsed = new URL(url);
  assert.equal(parsed.origin + parsed.pathname, 'https://www.google.com/maps/dir/');
  assert.equal(parsed.searchParams.get('api'), '1');
  assert.equal(parsed.searchParams.get('travelmode'), 'driving');
  assert.equal(
    parsed.searchParams.get('destination'),
    'Boulevard Shopping Belém, Av. Visconde de Souza Franco, 776, Reduto, Belém - PA'
  );
});
