const MAX_TTS_TEXT_LENGTH = 700;
const MIN_RETRY_AFTER_MS = 5_000;
const MAX_RETRY_AFTER_MS = 24 * 60 * 60 * 1000;

const BLOCKED_TTS_PATTERNS: RegExp[] = [
  /<\s*\/?\s*[a-z!?%]/i,
  /(javascript|vbscript|data\s*:\s*text\/html)\s*:/i,
  /\b(eval|alert|document\.cookie|window\.location|process\.env)\b/i,
  /(\$\(|\{\{|\}\}|\$\{[^}]+\})/,
];

export type TtsFailureCode =
  | 'RATE_LIMIT_EXCEEDED'
  | 'API_KEY_INVALID'
  | 'TTS_UNAVAILABLE';

export interface TtsErrorNotice {
  code: TtsFailureCode;
  userMessage: string;
  isQuotaOrKeyIssue: boolean;
}

export function sanitizeSpeechText(raw: unknown): string | null {
  if (typeof raw !== 'string') return null;
  const cleaned = raw
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();

  if (!cleaned || cleaned.length > MAX_TTS_TEXT_LENGTH) {
    return null;
  }

  if (BLOCKED_TTS_PATTERNS.some((pattern) => pattern.test(cleaned))) {
    return null;
  }

  return cleaned;
}

export function formatNaturalPortugueseSpeech(text: string): string {
  return text
    .replace(/\bClínica Evoluir & Cuidar\b/gi, 'Clínica Evoluir e Cuidar')
    .replace(/&/g, ' e ')
    .replace(/\bAutismo\s*\(TEA\)/gi, 'Autismo')
    .replace(/\bSíndrome de Down\s*\(T21\)/gi, 'Síndrome de Down')
    .replace(/\bTEA\b/g, 'transtorno do espectro autista')
    .replace(/\bTDAH\b/g, 'Tê Dê Á Agá')
    .replace(/\bT21\b/g, 'trissomia 21')
    .replace(/;/g, ',')
    .replace(/\s+/g, ' ')
    .trim();
}

export function isRateLimitTtsError(status?: number, message?: string): boolean {
  if (status === 429) return true;
  if (!message) return false;
  return /\b429\b|RESOURCE_EXHAUSTED|rate\s*limit\s*exceeded|quota\s*exceeded/i.test(message);
}

export function parseTtsRetryAfterMs(
  message?: string,
  fallbackMs = 5 * 60 * 1000
): number {
  if (!message) return fallbackMs;

  const retrySegmentMatch = message.match(
    /retry\s+in\s+((?:\d+(?:\.\d+)?(?:h|m|s|ms))+)/i
  );
  if (!retrySegmentMatch) return fallbackMs;

  const segment = retrySegmentMatch[1];
  let totalMs = 0;
  const tokenRegex = /(\d+(?:\.\d+)?)(ms|h|m|s)/gi;
  let token: RegExpExecArray | null;

  while ((token = tokenRegex.exec(segment)) !== null) {
    const value = Number(token[1]);
    const unit = token[2].toLowerCase();
    if (!Number.isFinite(value)) continue;
    if (unit === 'h') totalMs += value * 3_600_000;
    else if (unit === 'm') totalMs += value * 60_000;
    else if (unit === 's') totalMs += value * 1_000;
    else if (unit === 'ms') totalMs += value;
  }

  if (totalMs <= 0) return fallbackMs;
  return Math.min(Math.max(Math.round(totalMs), MIN_RETRY_AFTER_MS), MAX_RETRY_AFTER_MS);
}

export function formatTtsErrorNotice(
  status?: number,
  message?: string
): TtsErrorNotice {
  if (isRateLimitTtsError(status, message)) {
    return {
      code: 'RATE_LIMIT_EXCEEDED',
      userMessage:
        'Limite diário gratuito da voz neural atingido no momento. O atendimento segue normalmente por texto; para uso contínuo da voz, configure uma chave com faturamento ativo em Settings > Secrets.',
      isQuotaOrKeyIssue: true,
    };
  }

  const isAuthError =
    status === 401 ||
    status === 403 ||
    (status === 400 && /API_KEY_INVALID|API key/i.test(message || '')) ||
    /PERMISSION_DENIED|API_KEY_INVALID/i.test(message || '');

  if (isAuthError) {
    return {
      code: 'API_KEY_INVALID',
      userMessage:
        'Chave de API para voz indisponível no momento. Verifique a chave em Settings > Secrets; o atendimento segue normalmente por texto.',
      isQuotaOrKeyIssue: true,
    };
  }

  return {
    code: 'TTS_UNAVAILABLE',
    userMessage:
      'Não foi possível gerar o áudio natural da atendente no momento. O atendimento segue normalmente por texto.',
    isQuotaOrKeyIssue: false,
  };
}
