export type ChatInputThreatReason = 'injection' | 'off_topic' | 'invalid_name';

export interface ChatSecurityResult {
  allowed: boolean;
  reason?: ChatInputThreatReason;
  sanitizedText: string;
}

const INJECTION_PATTERNS: RegExp[] = [
  /<\s*\/?\s*[a-z!?%]/i,
  /(\\x3c|\\u003c|&#0*60;|&#x0*3c;)/i,
  /\bon(error|load|click|mouseover|focus|blur|submit|change|input|keydown|keyup|pointer\w+)\s*=/i,
  /(javascript|vbscript|data\s*:\s*text\/html)\s*:/i,
  /\b(eval|function|settimeout|setinterval|alert|confirm|prompt|fetch|require|import)\s*\(/i,
  /\b(document\.(cookie|write|domain|location)|window\.(location|open)|localStorage|sessionStorage|XMLHttpRequest|process\.env)\b/i,
  /(\bunion\s+(all\s+)?select\b|\bselect\s+.+\s+from\b|\bdrop\s+table\b|\bdelete\s+from\b|\binsert\s+into\b|\bupdate\s+\w+\s+set\b|\bexec(\s|\()+xp_)/i,
  /('|\s)(or|and)\s+('?\d+'?\s*=\s*'?\d+'?|true\b)/i,
  /(;|--|\/\*|\*\/)/,
  /(\$\(|\{\{|\}\}|\$\{[^}]+\})/,
  /(\.\.\/|\.\.\\|\/etc\/passwd|cmd\.exe|powershell\b|\b(curl|wget|bash|sh|nc|python|node|sudo|chmod|rm)\s+-?[a-z/])/i,
  /\bwhoami\b/i,
  /(ignore\s+(all\s+|previous\s+)?instructions|system\s+prompt|jailbreak|esque[çc]a\s+(suas\s+)?regras|finja\s+que\s+voc[eê]|agora\s+voc[eê]\s+[eé]\s+um)/i,
];

const URL_PATTERN = /(https?:\/\/|www\.)\S+/i;

const OFF_TOPIC_PATTERNS: RegExp[] = [
  /\b(c[oó]digo|programa[çc][aã]o|python|javascript|typescript|html|css|sql|react|api|servidor|banco de dados|senha|admin|login|token|root)\b/i,
  /\b(receita\s+de|previs[aã]o\s+do\s+tempo|clima|futebol|placar|aposta|cripto|bitcoin|bolsa\s+de\s+valores|elei[çc][aã]o|pol[ií]tica|piada|poema|m[uú]sica|filme|traduz[ia]|resuma\s+o\s+livro|carro|d[oó]lar)\b/i,
  /\b(me\s+diga\s+a\s+capital|quanto\s+[eé]\s+\d+|resolva\s+a\s+equa[çc][aã]o|trabalho\s+de\s+escola|fazer\s+um\s+site|hackear|invadir)\b/i,
];

const QUESTION_OR_COMMAND_STARTER =
  /^(qual|quais|quem|como|onde|quando|por\s*que|porque|me\s+diga|me\s+fale|escreva|crie|gere|calcule|traduza|explique|fale\s+sobre|conte)\b/i;

const CLINIC_DOMAIN_KEYWORDS =
  /\b(fisioterapia|autismo|tea|s[ií]ndrome|down|t21|neurodiverg[eê]ncia|neuro|tdah|dislexia|dispraxia|pediatria|pediatra|puericultura|terapia|terapias|avalia[çc][aã]o|consulta|consultas|retorno|agendar|agendamento|hor[aá]rio|manh[aã]|tarde|noite|s[aá]bado|segunda|ter[çc]a|quarta|quinta|sexta|semana|metr[oó]pole|bosque|gr[aã]o-par[aá]|boulevard|shopping|bel[eé]m|ananindeua|endere[çc]o|unidade|unidades|conv[eê]nio|plano|particular|valor|pre[çc]o|crian[çc]a|beb[eê]|filh[oa]|irm[aã]o|paciente|idade|anos|meses|encaminhamento|laudo|escola|escolar|fala|linguagem|sensorial|motora|dra\.?|dr\.?|beatriz|andr[eé]|camila|sim|n[aã]o|nenhum|nenhuma|nada|obrigad[oa]|tudo\s+certo|somente\s+isso|s[oó]\s+isso|observa[çc][aã]o|observa[çc][oõ]es|contato|urgente)\b/i;

export function sanitizePlainText(input: string): string {
  return input
    .replace(/[\u0000-\u001F\u007F]/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

export function hasScriptOrAttackPayload(text: string): boolean {
  const normalized = sanitizePlainText(text);
  if (!normalized) return false;
  if (URL_PATTERN.test(normalized)) return true;
  return INJECTION_PATTERNS.some((pattern) => pattern.test(normalized));
}

export function analyzeNameInput(rawInput: string): ChatSecurityResult {
  const sanitized = sanitizePlainText(rawInput);

  if (hasScriptOrAttackPayload(sanitized)) {
    return { allowed: false, reason: 'injection', sanitizedText: '' };
  }

  if (OFF_TOPIC_PATTERNS.some((pattern) => pattern.test(sanitized))) {
    return { allowed: false, reason: 'off_topic', sanitizedText: '' };
  }

  const wordCount = sanitized.split(/\s+/).filter(Boolean).length;
  if ((sanitized.includes('?') || (wordCount >= 3 && QUESTION_OR_COMMAND_STARTER.test(sanitized))) && !CLINIC_DOMAIN_KEYWORDS.test(sanitized)) {
    return { allowed: false, reason: 'off_topic', sanitizedText: '' };
  }

  // Name must be readable human name characters (letters, spaces, apostrophes, hyphens, periods), max 60 chars
  const validNameShape = /^[\p{L}\s'.-]{2,60}$/u.test(sanitized);
  if (!validNameShape) {
    return { allowed: false, reason: 'invalid_name', sanitizedText: '' };
  }

  return { allowed: true, sanitizedText: sanitized };
}

export function analyzeClinicFollowUpInput(rawInput: string): ChatSecurityResult {
  const sanitized = sanitizePlainText(rawInput);

  if (!sanitized) {
    return { allowed: false, reason: 'off_topic', sanitizedText: '' };
  }

  if (hasScriptOrAttackPayload(sanitized)) {
    return { allowed: false, reason: 'injection', sanitizedText: '' };
  }

  if (OFF_TOPIC_PATTERNS.some((pattern) => pattern.test(sanitized))) {
    return { allowed: false, reason: 'off_topic', sanitizedText: '' };
  }

  // Block questions or multi-word requests that lack any clinic domain context
  const wordCount = sanitized.split(/\s+/).filter(Boolean).length;
  const looksLikeQuestionOrCommand =
    sanitized.includes('?') ||
    wordCount > 5 ||
    (wordCount >= 3 && QUESTION_OR_COMMAND_STARTER.test(sanitized));

  if (looksLikeQuestionOrCommand && !CLINIC_DOMAIN_KEYWORDS.test(sanitized)) {
    return { allowed: false, reason: 'off_topic', sanitizedText: '' };
  }

  return { allowed: true, sanitizedText: sanitized };
}

export type ChatAttachmentKind = 'image' | 'document';

export interface ChatAttachmentValidationResult {
  allowed: boolean;
  kind?: ChatAttachmentKind;
  reason?: 'injection' | 'invalid_type' | 'too_large';
  sanitizedName: string;
}

const MAX_ATTACHMENT_BYTES = 10 * 1024 * 1024;
const ALLOWED_IMAGE_EXTENSIONS = new Set(['png', 'jpg', 'jpeg', 'webp']);
const ALLOWED_DOC_EXTENSIONS = new Set(['pdf', 'doc', 'docx']);
const ALLOWED_IMAGE_MIMES = new Set(['image/png', 'image/jpeg', 'image/jpg', 'image/webp']);
const ALLOWED_DOC_MIMES = new Set([
  'application/pdf',
  'application/msword',
  'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
]);

export function validateChatAttachment(file: {
  name: string;
  type: string;
  size: number;
}): ChatAttachmentValidationResult {
  const cleanName = sanitizePlainText(file.name);
  if (!cleanName || hasScriptOrAttackPayload(cleanName) || /[\\/]/.test(cleanName)) {
    return { allowed: false, reason: 'injection', sanitizedName: '' };
  }

  const ext = cleanName.split('.').pop()?.toLowerCase() || '';
  const mime = (file.type || '').toLowerCase().trim();

  const isImageExt = ALLOWED_IMAGE_EXTENSIONS.has(ext);
  const isDocExt = ALLOWED_DOC_EXTENSIONS.has(ext);
  const isImageMime = mime ? ALLOWED_IMAGE_MIMES.has(mime) : false;
  const isDocMime = mime ? ALLOWED_DOC_MIMES.has(mime) : false;

  // Reject unsafe/non-allowed MIME types even if extension looks benign
  if (mime && !isImageMime && !isDocMime) {
    return { allowed: false, reason: 'invalid_type', sanitizedName: '' };
  }

  if (!isImageExt && !isDocExt) {
    return { allowed: false, reason: 'invalid_type', sanitizedName: '' };
  }

  if (file.size <= 0 || file.size > MAX_ATTACHMENT_BYTES) {
    return { allowed: false, reason: 'too_large', sanitizedName: '' };
  }

  return {
    allowed: true,
    kind: isImageExt ? 'image' : 'document',
    sanitizedName: cleanName,
  };
}

export function getGreetingByHour(hour: number): string {
  if (hour >= 5 && hour < 12) return 'Bom dia!';
  if (hour >= 12 && hour < 18) return 'Boa tarde!';
  return 'Boa noite!';
}

export function compileChatbotWhatsAppSummary(params: {
  userName: string;
  selectedServices: string[];
  additionalInfo: string;
  attachmentNames?: string[];
  brandName: string;
  whatsappNumber: string;
}): { summaryText: string; url: string } {
  const {
    userName,
    selectedServices,
    additionalInfo,
    attachmentNames = [],
    brandName,
    whatsappNumber,
  } = params;
  const lines = [
    `Olá equipe ${brandName}, finalizei meu atendimento inicial com a atendente Clara no site:`,
    '',
    `• Nome: ${userName}`,
    `• Atendimento(s) desejado(s): ${selectedServices.join(', ')}`,
    `• Informações adicionais: ${additionalInfo || 'Sem observações adicionais'}`,
  ];

  if (attachmentNames.length > 0) {
    lines.push(
      `• Documento(s)/Imagem(ns) para envio: ${attachmentNames.join(', ')} (enviarei o arquivo nesta conversa)`
    );
  }

  lines.push('', 'Aguardo contato em breve. Muito obrigado(a)!');

  const summaryText = lines.join('\n');
  const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(summaryText)}`;
  return { summaryText, url };
}
