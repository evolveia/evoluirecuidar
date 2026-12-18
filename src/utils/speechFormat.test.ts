import test from 'node:test';
import assert from 'node:assert/strict';
import {
  formatNaturalPortugueseSpeech,
  formatTtsErrorNotice,
  isRateLimitTtsError,
  parseTtsRetryAfterMs,
  sanitizeSpeechText,
} from './speechFormat';

test('sanitizeSpeechText rejects empty, overly long, or script-like payloads and accepts normal messages', () => {
  assert.equal(sanitizeSpeechText(''), null);
  assert.equal(sanitizeSpeechText(123), null);
  assert.equal(sanitizeSpeechText('<script>alert(1)</script>'), null);
  assert.equal(sanitizeSpeechText('a'.repeat(701)), null);
  assert.equal(
    sanitizeSpeechText('Bom dia! Eu sou a Clara, atendente da Clínica Evoluir & Cuidar.'),
    'Bom dia! Eu sou a Clara, atendente da Clínica Evoluir & Cuidar.'
  );
});

test('formatNaturalPortugueseSpeech expands acronyms and symbols for smooth human pronunciation', () => {
  const formatted = formatNaturalPortugueseSpeech(
    'Clínica Evoluir & Cuidar: Atendimento para Autismo (TEA) e TDAH.'
  );
  assert.match(formatted, /Clínica Evoluir e Cuidar/);
  assert.match(formatted, /Autismo/);
  assert.match(formatted, /Tê Dê Á Agá/);
  assert.equal(formatted.includes('&'), false);
});

test('isRateLimitTtsError and parseTtsRetryAfterMs detect 429 limits and parse retry durations', () => {
  const sample =
    '429 Rate limit exceeded for model gemini-3.8-flash-lite-tts (limit: 10 requests per day on Free Tier). Please retry in 19h7m5s or upgrade your tier.';
  assert.equal(isRateLimitTtsError(429, sample), true);
  assert.equal(isRateLimitTtsError(500, 'RESOURCE_EXHAUSTED'), true);
  assert.equal(isRateLimitTtsError(502, 'Gateway error'), false);

  const expectedMs = (19 * 3600 + 7 * 60 + 5) * 1000;
  assert.equal(parseTtsRetryAfterMs(sample), expectedMs);
  assert.equal(parseTtsRetryAfterMs('Please retry in 42s.'), 42_000);
  assert.equal(parseTtsRetryAfterMs('No retry hint', 12_000), 12_000);
});

test('formatTtsErrorNotice classifies rate-limit, key, and general errors with natural clinic copy', () => {
  const quotaNotice = formatTtsErrorNotice(429, 'Rate limit exceeded');
  assert.equal(quotaNotice.code, 'RATE_LIMIT_EXCEEDED');
  assert.equal(quotaNotice.isQuotaOrKeyIssue, true);
  assert.match(quotaNotice.userMessage, /normalmente por texto/);

  const keyNotice = formatTtsErrorNotice(403, 'PERMISSION_DENIED');
  assert.equal(keyNotice.code, 'API_KEY_INVALID');
  assert.equal(keyNotice.isQuotaOrKeyIssue, true);
  assert.match(keyNotice.userMessage, /normalmente por texto/);

  const genericNotice = formatTtsErrorNotice(502, 'Upstream timeout');
  assert.equal(genericNotice.code, 'TTS_UNAVAILABLE');
  assert.equal(genericNotice.isQuotaOrKeyIssue, false);
});
