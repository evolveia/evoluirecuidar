import crypto from 'crypto';
import express, { type Request, type Response } from 'express';
import fs from 'fs/promises';
import os from 'os';
import path from 'path';
import { fileURLToPath } from 'url';
import { GoogleGenAI } from '@google/genai';
import {
  formatNaturalPortugueseSpeech,
  formatTtsErrorNotice,
  isRateLimitTtsError,
  parseTtsRetryAfterMs,
  sanitizeSpeechText,
} from './src/utils/speechFormat.ts';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const PORT = Number(process.env.PORT) || 3000;
const IS_PRODUCTION = process.env.NODE_ENV === 'production';

// Audio TTS requires v1beta on @google/genai >= 3.0.0
const audioAi = new GoogleGenAI({
  apiKey: process.env.GEMINI_API_KEY,
  apiVersion: 'v1beta',
  httpOptions: {
    headers: {
      'User-Agent': 'aistudio-build',
    },
  },
});

const PRIMARY_TTS_MODEL = 'gemini-3.8-flash-lite-tts';
const SECONDARY_TTS_MODEL = 'gemini-3.8-flash-tts';
const TTS_MODELS = [PRIMARY_TTS_MODEL, SECONDARY_TTS_MODEL] as const;

const CLARA_VOICE_NAME = 'Kore';
const CLARA_SPEECH_STYLE =
  'Voz feminina humana brasileira, acolhedora, natural, simpática, calma e muito clara, com entonação fluida e pausas naturais de recepcionista de clínica pediátrica, sem soar robótica ou sintética.';

const MAX_AUDIO_CACHE_ENTRIES = 48;
const DISK_CACHE_DIR = path.join(os.tmpdir(), 'evoluir-cuidar-tts-cache');

const audioCache = new Map<string, Buffer>();
const inFlightTts = new Map<string, Promise<Buffer>>();
const modelCooldownUntil = new Map<string, number>();

class TtsUpstreamError extends Error {
  status: number;
  retryAfterMs: number;

  constructor(message: string, status: number, retryAfterMs = 0) {
    super(message);
    this.name = 'TtsUpstreamError';
    this.status = status;
    this.retryAfterMs = retryAfterMs;
  }
}

function getCacheHash(normalizedInput: string): string {
  return crypto
    .createHash('sha256')
    .update(`${CLARA_VOICE_NAME}:${normalizedInput}`)
    .digest('hex');
}

function getCachedAudio(cacheKey: string): Buffer | null {
  const existing = audioCache.get(cacheKey);
  if (!existing) return null;
  audioCache.delete(cacheKey);
  audioCache.set(cacheKey, existing);
  return existing;
}

function setCachedAudio(cacheKey: string, wavBuffer: Buffer): void {
  if (audioCache.size >= MAX_AUDIO_CACHE_ENTRIES) {
    const oldestKey = audioCache.keys().next().value;
    if (oldestKey) {
      audioCache.delete(oldestKey);
    }
  }
  audioCache.set(cacheKey, wavBuffer);
}

async function readDiskCachedAudio(cacheHash: string): Promise<Buffer | null> {
  const filePath = path.join(DISK_CACHE_DIR, `${cacheHash}.wav`);
  try {
    const buf = await fs.readFile(filePath);
    return buf.length > 44 ? buf : null;
  } catch {
    return null;
  }
}

async function writeDiskCachedAudio(cacheHash: string, wavBuffer: Buffer): Promise<void> {
  try {
    await fs.mkdir(DISK_CACHE_DIR, { recursive: true });
    await fs.writeFile(path.join(DISK_CACHE_DIR, `${cacheHash}.wav`), wavBuffer);
  } catch {
    // Non-fatal if temp disk cache is unavailable
  }
}

function delay(ms: number): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

async function invokeTtsModel(
  model: (typeof TTS_MODELS)[number],
  normalizedInput: string
): Promise<Buffer> {
  const interaction =
    model === PRIMARY_TTS_MODEL
      ? await audioAi.interactions.create({
          model,
          input: [
            {
              type: 'text',
              text: normalizedInput,
              annotations: [
                {
                  type: 'speech_metadata',
                  style: CLARA_SPEECH_STYLE,
                },
              ],
            },
          ],
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: [
              {
                language: 'pt-BR',
                voice: CLARA_VOICE_NAME,
              },
            ],
          },
          store: false,
        })
      : await audioAi.interactions.create({
          model,
          input: [
            {
              type: 'text',
              text: `Clara: ${normalizedInput}`,
              annotations: [
                {
                  type: 'speech_metadata',
                  speaker: 'Clara',
                  style: CLARA_SPEECH_STYLE,
                },
              ],
            },
          ],
          response_format: { type: 'audio' },
          generation_config: {
            speech_config: {
              speakers: [
                {
                  speaker: 'Clara',
                  voice: CLARA_VOICE_NAME,
                },
              ],
            },
          },
          store: false,
        });

  const base64Data = interaction.output_audio?.data;
  if (!base64Data) {
    throw new TtsUpstreamError('Empty audio payload returned by TTS model', 502);
  }

  return Buffer.from(base64Data, 'base64');
}

async function synthesizeWithResilience(normalizedInput: string): Promise<Buffer> {
  const now = Date.now();
  let lastError: TtsUpstreamError | null = null;
  let longestRetryAfterMs = 0;

  for (const model of TTS_MODELS) {
    const blockedUntil = modelCooldownUntil.get(model) ?? 0;
    if (blockedUntil > now) {
      longestRetryAfterMs = Math.max(longestRetryAfterMs, blockedUntil - now);
      continue;
    }

    for (let attempt = 0; attempt < 2; attempt += 1) {
      try {
        return await invokeTtsModel(model, normalizedInput);
      } catch (err) {
        const errObj = err as { status?: number; message?: string };
        const status =
          typeof errObj?.status === 'number' ? errObj.status : 502;
        const message = errObj?.message || 'TTS request failed';

        if (isRateLimitTtsError(status, message)) {
          const retryMs = parseTtsRetryAfterMs(message);
          modelCooldownUntil.set(model, Date.now() + retryMs);
          longestRetryAfterMs = Math.max(longestRetryAfterMs, retryMs);
          console.warn(
            `[TTS cooldown] ${model} rate-limited; pausing model for ${Math.round(
              retryMs / 1000
            )}s.`
          );
          lastError = new TtsUpstreamError(message, 429, retryMs);
          break; // Try next fallback model immediately
        }

        const isTransient = status >= 500 && status < 600;
        lastError = new TtsUpstreamError(message, status);
        if (isTransient && attempt === 0) {
          await delay(350);
          continue;
        }
        break;
      }
    }
  }

  if (lastError) {
    throw lastError;
  }

  throw new TtsUpstreamError(
    'All TTS models are in rate-limit cooldown.',
    429,
    longestRetryAfterMs || 60_000
  );
}

async function generateClaraSpeechWav(spokenText: string): Promise<Buffer> {
  const normalizedInput = formatNaturalPortugueseSpeech(spokenText);
  const cached = getCachedAudio(normalizedInput);
  if (cached) {
    return cached;
  }

  const cacheHash = getCacheHash(normalizedInput);
  const diskCached = await readDiskCachedAudio(cacheHash);
  if (diskCached) {
    setCachedAudio(normalizedInput, diskCached);
    return diskCached;
  }

  const existingInFlight = inFlightTts.get(normalizedInput);
  if (existingInFlight) {
    return existingInFlight;
  }

  const work = synthesizeWithResilience(normalizedInput)
    .then(async (wavBuffer) => {
      setCachedAudio(normalizedInput, wavBuffer);
      await writeDiskCachedAudio(cacheHash, wavBuffer);
      return wavBuffer;
    })
    .finally(() => {
      inFlightTts.delete(normalizedInput);
    });

  inFlightTts.set(normalizedInput, work);
  return work;
}

async function createApp() {
  const app = express();
  app.disable('x-powered-by');
  app.use(express.json({ limit: '16kb' }));

  app.get('/api/health', (_req: Request, res: Response) => {
    res.json({ ok: true });
  });

  app.post('/api/tts', async (req: Request, res: Response) => {
    if (!process.env.GEMINI_API_KEY) {
      const notice = formatTtsErrorNotice(403, 'PERMISSION_DENIED');
      res.status(200).json({
        available: false,
        code: notice.code,
        error: notice.userMessage,
      });
      return;
    }

    const sanitizedText = sanitizeSpeechText(req.body?.text);
    if (!sanitizedText) {
      res.status(400).json({
        available: false,
        code: 'INVALID_TEXT',
        error: 'Texto inválido para síntese de voz.',
      });
      return;
    }

    try {
      const wavBuffer = await generateClaraSpeechWav(sanitizedText);
      res.setHeader('Content-Type', 'audio/wav');
      res.setHeader('Cache-Control', 'private, max-age=3600');
      res.setHeader('X-Content-Type-Options', 'nosniff');
      res.send(wavBuffer);
    } catch (error) {
      const errObj = error as {
        status?: number;
        message?: string;
        retryAfterMs?: number;
      };
      const status =
        typeof errObj?.status === 'number' && errObj.status >= 400 && errObj.status < 600
          ? errObj.status
          : 502;
      const notice = formatTtsErrorNotice(status, errObj?.message);

      if (notice.isQuotaOrKeyIssue) {
        // Return structured availability status so the client informs the user cleanly
        // without spamming browser console 429 failures or stopping text service.
        res.setHeader('Cache-Control', 'no-store');
        res.status(200).json({
          available: false,
          code: notice.code,
          retryAfterSeconds: errObj?.retryAfterMs
            ? Math.ceil(errObj.retryAfterMs / 1000)
            : undefined,
          error: notice.userMessage,
        });
        return;
      }

      console.warn('[TTS warning]', status, errObj?.message || 'Unknown TTS error');
      res.status(status).json({
        available: false,
        code: notice.code,
        error: notice.userMessage,
      });
    }
  });

  app.use('/images', (_req: Request, res: Response, next) => {
    res.setHeader('Access-Control-Allow-Origin', '*');
    res.setHeader('Cross-Origin-Resource-Policy', 'cross-origin');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    next();
  });

  if (IS_PRODUCTION) {
    const distDir = path.resolve(__dirname, 'dist');
    const distIndexHtml = await fs.readFile(path.join(distDir, 'index.html'), 'utf-8');
    app.use(express.static(distDir, { index: false }));
    app.use((req: Request, res: Response) => {
      const forwardedHost = req.headers['x-forwarded-host'];
      const hostHeader =
        (Array.isArray(forwardedHost) ? forwardedHost[0] : forwardedHost) ||
        req.headers.host;
      let html = distIndexHtml;
      if (hostHeader && !process.env.VITE_SITE_URL?.trim()) {
        const forwardedProto = req.headers['x-forwarded-proto'];
        const proto =
          (Array.isArray(forwardedProto) ? forwardedProto[0] : forwardedProto)
            ?.split(',')[0]
            ?.trim() || (hostHeader.startsWith('localhost') ? 'http' : 'https');
        const origin = `${proto}://${hostHeader}`;
        html = html
          .replace(
            /(content|href)=["'](?:https?:\/\/[^"']*)?\/images\/og-evoluir-e-cuidar\.png["']/g,
            `$1="${origin}/images/og-evoluir-e-cuidar.png"`
          )
          .replace(
            /"image":\s*"(?:https?:\/\/[^"]*)?\/images\/og-evoluir-e-cuidar\.png"/g,
            `"image": "${origin}/images/og-evoluir-e-cuidar.png"`
          )
          .replace(
            /(<meta\s+property="og:url"\s+content=")([^"]+)(")/g,
            `$1${origin}/$3`
          )
          .replace(
            /(<link\s+rel="canonical"\s+href=")([^"]+)(")/g,
            `$1${origin}/$3`
          );
      }
      res.type('html').send(html);
    });
  } else {
    const { createServer: createViteServer } = await import('vite');
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: 'spa',
    });
    app.use(vite.middlewares);
  }

  return app;
}

createApp()
  .then((app) => {
    app.listen(PORT, '0.0.0.0', () => {
      console.log(`Clínica Evoluir & Cuidar server running on http://localhost:${PORT}`);
    });
  })
  .catch((err) => {
    console.error('Failed to start server:', err);
    process.exit(1);
  });
