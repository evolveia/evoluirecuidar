import { useCallback, useEffect, useRef, useState } from 'react';
import {
  Check,
  ExternalLink,
  FileText,
  Loader2,
  MessageCircle,
  Paperclip,
  RotateCcw,
  Send,
  ShieldAlert,
  Square,
  Volume2,
  VolumeX,
  X,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import { CLINIC_INFO } from '../data/clinicData';
import {
  analyzeClinicFollowUpInput,
  analyzeNameInput,
  compileChatbotWhatsAppSummary,
  getGreetingByHour,
  validateChatAttachment,
  type ChatAttachmentKind,
} from '../utils/chatSecurity';

type ChatStep =
  | 'ask_name'
  | 'choose_services'
  | 'ask_details'
  | 'summary'
  | 'terminated';

interface ServiceChoice {
  id: string;
  label: string;
}

const SERVICE_CHOICES: ServiceChoice[] = [
  {
    id: 'fisioterapia',
    label: 'Fisioterapia Pediátrica e Neurofuncional',
  },
  {
    id: 'autismo-tea',
    label: 'Atendimento para Autismo (TEA)',
  },
  {
    id: 'sindrome-down',
    label: 'Síndrome de Down e Estimulação Precoce',
  },
  {
    id: 'neurodivergencia',
    label: 'Neurodivergência (TDAH, Dislexia e Integração Sensorial)',
  },
  {
    id: 'pediatria',
    label: 'Pediatria e Puericultura',
  },
];

interface ChatAttachmentItem {
  id: string;
  name: string;
  kind: ChatAttachmentKind;
  sizeLabel: string;
  previewUrl?: string;
}

interface ChatSummaryPayload {
  userName: string;
  selectedServices: string[];
  additionalInfo: string;
  attachments?: ChatAttachmentItem[];
  whatsappUrl: string;
}

interface ChatMessage {
  id: string;
  sender: 'attendant' | 'user' | 'security';
  text: string;
  speechText?: string;
  attachments?: ChatAttachmentItem[];
  summary?: ChatSummaryPayload;
}

function formatAttachmentSize(bytes: number): string {
  if (bytes < 1024) return `${bytes} B`;
  const kb = bytes / 1024;
  if (kb < 1024) return `${Math.round(kb)} KB`;
  return `${(kb / 1024).toFixed(1)} MB`;
}

function buildOpeningText(): string {
  const greeting = getGreetingByHour(new Date().getHours());
  return `${greeting} Eu sou a Clara, atendente da ${CLINIC_INFO.brandName}. Para iniciarmos seu atendimento com carinho e clareza, qual é o seu nome?`;
}

function buildInitialMessages(): ChatMessage[] {
  return [
    {
      id: 'clara-greeting-1',
      sender: 'attendant',
      text: buildOpeningText(),
    },
  ];
}

export function ChatbotWidget() {
  const [isOpen, setIsOpen] = useState(false);
  const [hideOnBookingMobile, setHideOnBookingMobile] = useState(false);
  const [audioEnabled, setAudioEnabled] = useState(true);
  const [isLoadingAudio, setIsLoadingAudio] = useState(false);
  const [isSpeaking, setIsSpeaking] = useState(false);
  const [activeAudioMsgId, setActiveAudioMsgId] = useState<string | null>(null);
  const [audioError, setAudioError] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const [step, setStep] = useState<ChatStep>('ask_name');

  const [userName, setUserName] = useState('');
  const [nameInput, setNameInput] = useState('');
  const [selectedServices, setSelectedServices] = useState<string[]>([]);
  const [detailsInput, setDetailsInput] = useState('');
  const [pendingAttachments, setPendingAttachments] = useState<ChatAttachmentItem[]>([]);
  const [attachmentHint, setAttachmentHint] = useState('');
  const [nameHint, setNameHint] = useState('');
  const [messages, setMessages] = useState<ChatMessage[]>(() => buildInitialMessages());

  const scrollEndRef = useRef<HTMLDivElement | null>(null);
  const typingTimerRef = useRef<number | null>(null);
  const fileInputRef = useRef<HTMLInputElement | null>(null);
  const attachmentUrlsRef = useRef<Set<string>>(new Set());

  const audioCtxRef = useRef<AudioContext | null>(null);
  const activeSourceRef = useRef<AudioBufferSourceNode | null>(null);
  const activeHtmlAudioRef = useRef<HTMLAudioElement | null>(null);
  const activeObjectUrlRef = useRef<string | null>(null);
  const fetchAbortRef = useRef<AbortController | null>(null);
  const wavCacheRef = useRef<Map<string, ArrayBuffer>>(new Map());
  const playbackSessionRef = useRef(0);
  const ttsQuotaBlockedRef = useRef(false);

  const unlockAudioContext = useCallback(() => {
    if (typeof window === 'undefined') return null;
    const AudioCtxCtor =
      window.AudioContext ||
      (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtxCtor) return null;

    if (!audioCtxRef.current || audioCtxRef.current.state === 'closed') {
      audioCtxRef.current = new AudioCtxCtor();
    }
    if (audioCtxRef.current.state === 'suspended') {
      void audioCtxRef.current.resume().catch(() => {});
    }
    return audioCtxRef.current;
  }, []);

  const stopSpeech = useCallback(() => {
    playbackSessionRef.current += 1;

    if (fetchAbortRef.current) {
      fetchAbortRef.current.abort();
      fetchAbortRef.current = null;
    }

    if (activeSourceRef.current) {
      activeSourceRef.current.onended = null;
      try {
        activeSourceRef.current.stop();
      } catch {
        // Already stopped
      }
      activeSourceRef.current.disconnect();
      activeSourceRef.current = null;
    }

    if (activeHtmlAudioRef.current) {
      activeHtmlAudioRef.current.onended = null;
      activeHtmlAudioRef.current.onerror = null;
      activeHtmlAudioRef.current.pause();
      activeHtmlAudioRef.current.src = '';
      activeHtmlAudioRef.current = null;
    }

    if (activeObjectUrlRef.current) {
      URL.revokeObjectURL(activeObjectUrlRef.current);
      activeObjectUrlRef.current = null;
    }

    setIsLoadingAudio(false);
    setIsSpeaking(false);
    setActiveAudioMsgId(null);
  }, []);

  const playWavArrayBuffer = useCallback(
    async (rawWav: ArrayBuffer, messageId: string, sessionToken: number) => {
      if (sessionToken !== playbackSessionRef.current) return;

      const ctx = unlockAudioContext();
      if (ctx) {
        try {
          if (ctx.state === 'suspended') {
            await ctx.resume();
          }
          const decoded = await ctx.decodeAudioData(rawWav.slice(0));
          if (sessionToken !== playbackSessionRef.current) return;

          const source = ctx.createBufferSource();
          source.buffer = decoded;
          source.connect(ctx.destination);
          source.onended = () => {
            if (activeSourceRef.current === source) {
              activeSourceRef.current = null;
              setIsSpeaking(false);
              setActiveAudioMsgId(null);
            }
          };

          activeSourceRef.current = source;
          setIsLoadingAudio(false);
          setIsSpeaking(true);
          setActiveAudioMsgId(messageId);
          source.start(0);
          return;
        } catch {
          // Fall back to HTML5 Audio if decodeAudioData is unavailable
        }
      }

      if (sessionToken !== playbackSessionRef.current) return;

      const blob = new Blob([rawWav], { type: 'audio/wav' });
      const objectUrl = URL.createObjectURL(blob);
      activeObjectUrlRef.current = objectUrl;

      const audioEl = new Audio(objectUrl);
      activeHtmlAudioRef.current = audioEl;
      audioEl.onended = () => {
        if (activeHtmlAudioRef.current === audioEl) {
          activeHtmlAudioRef.current = null;
          setIsSpeaking(false);
          setActiveAudioMsgId(null);
        }
        if (activeObjectUrlRef.current === objectUrl) {
          URL.revokeObjectURL(objectUrl);
          activeObjectUrlRef.current = null;
        }
      };
      audioEl.onerror = () => {
        if (activeHtmlAudioRef.current === audioEl) {
          activeHtmlAudioRef.current = null;
          setIsSpeaking(false);
          setActiveAudioMsgId(null);
          setAudioError('Não foi possível reproduzir o áudio neste navegador.');
        }
      };

      setIsLoadingAudio(false);
      setIsSpeaking(true);
      setActiveAudioMsgId(messageId);
      await audioEl.play();
    },
    [unlockAudioContext]
  );

  const speakText = useCallback(
    async (rawText: string, messageId: string, force = false) => {
      if (!force && (!audioEnabled || ttsQuotaBlockedRef.current)) return;
      const trimmed = rawText.trim();
      if (!trimmed) return;

      stopSpeech();
      setAudioError('');
      const sessionToken = playbackSessionRef.current;

      const cachedWav = wavCacheRef.current.get(trimmed);
      if (cachedWav) {
        await playWavArrayBuffer(cachedWav, messageId, sessionToken);
        return;
      }

      const controller = new AbortController();
      fetchAbortRef.current = controller;
      setIsLoadingAudio(true);
      setActiveAudioMsgId(messageId);

      try {
        const response = await fetch('/api/tts', {
          method: 'POST',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({ text: trimmed }),
          signal: controller.signal,
        });

        const contentType = response.headers.get('content-type') || '';
        if (contentType.includes('application/json')) {
          const body = (await response.json()) as {
            available?: boolean;
            code?: string;
            error?: string;
          };
          if (sessionToken !== playbackSessionRef.current) return;

          if (
            body?.code === 'RATE_LIMIT_EXCEEDED' ||
            body?.code === 'API_KEY_INVALID'
          ) {
            ttsQuotaBlockedRef.current = true;
          }

          setIsLoadingAudio(false);
          setIsSpeaking(false);
          setActiveAudioMsgId(null);
          setAudioError(
            body?.error ||
              'Não foi possível gerar o áudio natural da atendente no momento. O atendimento segue normalmente por texto.'
          );
          return;
        }

        if (!response.ok) {
          throw new Error('Não foi possível reproduzir a voz natural no momento.');
        }

        const wavBuffer = await response.arrayBuffer();
        if (sessionToken !== playbackSessionRef.current) return;

        ttsQuotaBlockedRef.current = false;

        if (wavCacheRef.current.size >= 24) {
          const oldest = wavCacheRef.current.keys().next().value;
          if (oldest) wavCacheRef.current.delete(oldest);
        }
        wavCacheRef.current.set(trimmed, wavBuffer);

        await playWavArrayBuffer(wavBuffer, messageId, sessionToken);
      } catch (err) {
        if ((err as { name?: string })?.name === 'AbortError') return;
        if (sessionToken !== playbackSessionRef.current) return;
        setIsLoadingAudio(false);
        setIsSpeaking(false);
        setActiveAudioMsgId(null);
        setAudioError(
          err instanceof Error
            ? err.message
            : 'Áudio indisponível no momento; atendimento segue por texto.'
        );
      }
    },
    [audioEnabled, playWavArrayBuffer, stopSpeech]
  );

  const revokeAllAttachmentUrls = useCallback(() => {
    attachmentUrlsRef.current.forEach((url) => URL.revokeObjectURL(url));
    attachmentUrlsRef.current.clear();
  }, []);

  const clearTypingTimer = useCallback(() => {
    if (typingTimerRef.current !== null) {
      window.clearTimeout(typingTimerRef.current);
      typingTimerRef.current = null;
    }
  }, []);

  useEffect(() => {
    const bookingEl = document.getElementById('contato');
    if (!bookingEl || typeof IntersectionObserver === 'undefined') return;

    const observer = new IntersectionObserver(
      (entries) => {
        const entry = entries[0];
        const isSmallScreen = window.innerWidth < 1024;
        setHideOnBookingMobile(isSmallScreen && entry.isIntersecting);
      },
      { threshold: 0.25 }
    );

    observer.observe(bookingEl);
    return () => observer.disconnect();
  }, []);

  useEffect(() => {
    if (isOpen) {
      scrollEndRef.current?.scrollIntoView({ behavior: 'auto' });
    }
  }, [isOpen, messages, step, isTyping, pendingAttachments.length]);

  useEffect(() => {
    if (!isOpen) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') {
        stopSpeech();
        setIsOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [isOpen, stopSpeech]);

  useEffect(() => {
    return () => {
      clearTypingTimer();
      stopSpeech();
      revokeAllAttachmentUrls();
      if (audioCtxRef.current && audioCtxRef.current.state !== 'closed') {
        void audioCtxRef.current.close().catch(() => {});
      }
    };
  }, [clearTypingTimer, stopSpeech, revokeAllAttachmentUrls]);

  const queueAttendantReply = useCallback(
    (
      nextMessage: Omit<ChatMessage, 'id' | 'sender'>,
      nextStep: ChatStep,
      speechOverride?: string
    ) => {
      clearTypingTimer();
      setIsTyping(true);

      const prefersReducedMotion =
        typeof window !== 'undefined' &&
        window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
      const delayMs = prefersReducedMotion ? 180 : 620;

      typingTimerRef.current = window.setTimeout(() => {
        typingTimerRef.current = null;
        const msgId = `clara-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`;
        setIsTyping(false);
        setStep(nextStep);
        setMessages((prev) => [
          ...prev,
          {
            id: msgId,
            sender: 'attendant',
            text: nextMessage.text,
            speechText: speechOverride || nextMessage.text,
            summary: nextMessage.summary,
          },
        ]);
        void speakText(speechOverride || nextMessage.text, msgId);
      }, delayMs);
    },
    [clearTypingTimer, speakText]
  );

  const terminateConversation = useCallback(() => {
    clearTypingTimer();
    stopSpeech();
    revokeAllAttachmentUrls();
    setIsTyping(false);
    setNameInput('');
    setDetailsInput('');
    setPendingAttachments([]);
    setAttachmentHint('');
    setSelectedServices([]);
    setNameHint('');
    setStep('terminated');

    const msgId = `security-close-${Date.now()}`;
    const closureText =
      'Atendimento encerrado. Por segurança, não respondemos a comandos suspeitos ou solicitações fora dos serviços da Clínica Evoluir & Cuidar.';

    setMessages((prev) => [
      ...prev,
      {
        id: msgId,
        sender: 'security',
        text: closureText,
      },
    ]);
    void speakText(closureText, msgId);
  }, [clearTypingTimer, stopSpeech, revokeAllAttachmentUrls, speakText]);

  const handleToggleOpen = () => {
    if (isOpen) {
      stopSpeech();
      setIsOpen(false);
      return;
    }

    unlockAudioContext();
    setIsOpen(true);
    const latestAttendant = [...messages]
      .reverse()
      .find((m) => m.sender === 'attendant' || m.sender === 'security');
    if (latestAttendant && audioEnabled) {
      void speakText(latestAttendant.speechText || latestAttendant.text, latestAttendant.id);
    }
  };

  const handleToggleAudio = () => {
    if (audioEnabled) {
      setAudioEnabled(false);
      setAudioError('');
      stopSpeech();
    } else {
      unlockAudioContext();
      setAudioEnabled(true);
      setAudioError('');
      const latestAttendant = [...messages]
        .reverse()
        .find((m) => m.sender === 'attendant' || m.sender === 'security');
      if (latestAttendant) {
        void speakText(
          latestAttendant.speechText || latestAttendant.text,
          latestAttendant.id,
          true
        );
      }
    }
  };

  const handleReplayMessage = (msg: ChatMessage) => {
    unlockAudioContext();
    if (activeAudioMsgId === msg.id && (isSpeaking || isLoadingAudio)) {
      stopSpeech();
      return;
    }
    void speakText(msg.speechText || msg.text, msg.id, true);
  };

  const handleNameSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isTyping || step !== 'ask_name') return;

    unlockAudioContext();
    const analysis = analyzeNameInput(nameInput);

    if (!analysis.allowed) {
      if (analysis.reason === 'injection' || analysis.reason === 'off_topic') {
        terminateConversation();
        return;
      }
      setNameHint('Por favor, informe apenas o seu nome usando letras para continuarmos.');
      return;
    }

    const validName = analysis.sanitizedText;
    setNameHint('');
    setUserName(validName);
    setNameInput('');

    setMessages((prev) => [
      ...prev,
      { id: `user-name-${Date.now()}`, sender: 'user', text: validName },
    ]);

    queueAttendantReply(
      {
        text: `Muito prazer, ${validName}! Qual atendimento você precisa hoje? Pode marcar uma ou mais especialidades abaixo:`,
      },
      'choose_services',
      'Muito prazer! Qual atendimento você precisa hoje? Pode marcar uma ou mais especialidades abaixo.'
    );
  };

  const handleToggleService = (label: string) => {
    if (step !== 'choose_services' || isTyping) return;
    setSelectedServices((prev) =>
      prev.includes(label) ? prev.filter((item) => item !== label) : [...prev, label]
    );
  };

  const handleConfirmServices = () => {
    if (step !== 'choose_services' || isTyping || selectedServices.length === 0) return;

    unlockAudioContext();
    const chosenSummary = selectedServices.join(', ');
    setMessages((prev) => [
      ...prev,
      {
        id: `user-services-${Date.now()}`,
        sender: 'user',
        text: `Atendimento(s): ${chosenSummary}`,
      },
    ]);

    queueAttendantReply(
      {
        text: `Perfeito, ${userName}! Você tem mais alguma informação que gostaria de falar sobre esse atendimento? Pode escrever abaixo ou enviar um documento ou imagem (como encaminhamento, laudo ou foto).`,
      },
      'ask_details',
      'Perfeito! Você tem mais alguma informação que gostaria de falar sobre esse atendimento? Pode escrever abaixo ou enviar um documento ou imagem, como encaminhamento, laudo ou foto.'
    );
  };

  const handleFileSelection = (e: React.ChangeEvent<HTMLInputElement>) => {
    const fileList = e.target.files;
    if (!fileList || fileList.length === 0) return;

    setAttachmentHint('');
    const nextItems: ChatAttachmentItem[] = [];

    for (const file of Array.from(fileList)) {
      if (pendingAttachments.length + nextItems.length >= 3) {
        setAttachmentHint('Você pode anexar no máximo 3 documentos ou imagens por atendimento.');
        break;
      }

      const check = validateChatAttachment({
        name: file.name,
        type: file.type,
        size: file.size,
      });

      if (!check.allowed || !check.kind) {
        if (check.reason === 'injection') {
          e.target.value = '';
          terminateConversation();
          return;
        }
        setAttachmentHint(
          check.reason === 'too_large'
            ? 'Cada documento ou imagem deve ter no máximo 10 MB.'
            : 'Envie apenas documentos (PDF, DOC, DOCX) ou imagens (JPG, PNG, WEBP).'
        );
        continue;
      }

      let previewUrl: string | undefined;
      if (check.kind === 'image') {
        previewUrl = URL.createObjectURL(file);
        attachmentUrlsRef.current.add(previewUrl);
      }

      nextItems.push({
        id: `att-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
        name: check.sanitizedName,
        kind: check.kind,
        sizeLabel: formatAttachmentSize(file.size),
        previewUrl,
      });
    }

    if (nextItems.length > 0) {
      setPendingAttachments((prev) => [...prev, ...nextItems]);
    }
    e.target.value = '';
  };

  const handleRemoveAttachment = (attachmentId: string) => {
    setPendingAttachments((prev) => {
      const target = prev.find((item) => item.id === attachmentId);
      if (target?.previewUrl) {
        URL.revokeObjectURL(target.previewUrl);
        attachmentUrlsRef.current.delete(target.previewUrl);
      }
      return prev.filter((item) => item.id !== attachmentId);
    });
    setAttachmentHint('');
  };

  const handleDetailsSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (isTyping || step !== 'ask_details') return;

    unlockAudioContext();
    const rawTrimmed = detailsInput.trim();
    if (!rawTrimmed && pendingAttachments.length === 0) return;

    let cleanDetails = '';
    if (rawTrimmed) {
      const analysis = analyzeClinicFollowUpInput(rawTrimmed);
      if (!analysis.allowed) {
        terminateConversation();
        return;
      }
      cleanDetails = analysis.sanitizedText;
    } else {
      cleanDetails = 'Documento(s) / imagem(ns) enviado(s) pelo cliente.';
    }

    const attachmentsToSend = [...pendingAttachments];
    setDetailsInput('');
    setPendingAttachments([]);
    setAttachmentHint('');

    const { url } = compileChatbotWhatsAppSummary({
      userName,
      selectedServices,
      additionalInfo: cleanDetails,
      attachmentNames: attachmentsToSend.map((att) => att.name),
      brandName: CLINIC_INFO.brandName,
      whatsappNumber: CLINIC_INFO.whatsappNumber,
    });

    setMessages((prev) => [
      ...prev,
      {
        id: `user-details-${Date.now()}`,
        sender: 'user',
        text: rawTrimmed ? cleanDetails : '',
        attachments: attachmentsToSend,
      },
    ]);

    const closingSpeech =
      'Muito obrigada pelas informações! Em breve estaremos em contato com você. Preparei o resumo do nosso atendimento para você enviar diretamente para o nosso WhatsApp.';

    queueAttendantReply(
      {
        text: `Muito obrigada pelas informações, ${userName}! Em breve estaremos em contato. Abaixo está o resumo do que conversamos para enviar diretamente para o nosso WhatsApp:`,
        summary: {
          userName,
          selectedServices: [...selectedServices],
          additionalInfo: cleanDetails,
          attachments: attachmentsToSend,
          whatsappUrl: url,
        },
      },
      'summary',
      closingSpeech
    );
  };

  const handleReset = () => {
    unlockAudioContext();
    clearTypingTimer();
    stopSpeech();
    revokeAllAttachmentUrls();
    setAudioError('');
    setIsTyping(false);
    setUserName('');
    setNameInput('');
    setSelectedServices([]);
    setDetailsInput('');
    setPendingAttachments([]);
    setAttachmentHint('');
    setNameHint('');
    setStep('ask_name');
    const fresh = buildInitialMessages();
    setMessages(fresh);
    if (isOpen && audioEnabled && fresh[0]) {
      void speakText(fresh[0].text, fresh[0].id);
    }
  };

  const suppressTrigger = !isOpen && hideOnBookingMobile;

  return (
    <div className="fixed bottom-4 right-4 sm:bottom-6 sm:right-6 z-40">
      <AnimatePresence>
        {isOpen && (
          <motion.div
            role="dialog"
            aria-label="Atendimento virtual Clara — Clínica Evoluir & Cuidar"
            initial={{ opacity: 0, y: 16, scale: 0.96 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.96 }}
            transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
            className="mb-3 w-[calc(100vw-2rem)] sm:w-[390px] bg-white rounded-2xl border border-[#1A343E]/18 shadow-2xl overflow-hidden flex flex-col max-h-[78vh]"
          >
            {/* Attendant Header */}
            <div className="bg-[#1A343E] text-white px-4 py-3.5 flex items-center justify-between gap-2.5 border-b border-[#42897F]/45">
              <div className="flex items-center gap-3 min-w-0">
                <div className="relative w-10 h-10 rounded-full bg-white flex items-center justify-center shrink-0 border-2 border-[#E56C53]/80 overflow-hidden p-1">
                  <img
                    src={CLINIC_INFO.emblemSrc}
                    alt="Clara, atendente da Clínica Evoluir & Cuidar"
                    className="w-full h-full object-contain"
                  />
                </div>
                <div className="min-w-0">
                  <p className="font-serif text-base font-semibold truncate text-white">
                    Clara · Evoluir &amp; Cuidar
                  </p>
                  <p className="text-xs text-[#F49A87] truncate">
                    {isLoadingAudio
                      ? 'Preparando voz natural...'
                      : isSpeaking
                        ? 'Falando em voz natural...'
                        : audioEnabled
                          ? 'Voz humana e texto'
                          : 'Atendimento em texto'}
                  </p>
                </div>
              </div>

              <div className="flex items-center gap-1 shrink-0">
                <button
                  type="button"
                  onClick={handleToggleAudio}
                  title={audioEnabled ? 'Silenciar voz da atendente' : 'Ativar voz da atendente'}
                  aria-label={
                    audioEnabled ? 'Silenciar voz da atendente' : 'Ativar voz da atendente'
                  }
                  aria-pressed={audioEnabled}
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white/85 hover:text-white hover:bg-white/10 transition-colors"
                >
                  {audioEnabled ? (
                    <Volume2 className="w-4 h-4 text-[#43A095]" aria-hidden="true" />
                  ) : (
                    <VolumeX className="w-4 h-4 text-white/70" aria-hidden="true" />
                  )}
                </button>
                <button
                  type="button"
                  onClick={handleReset}
                  title="Reiniciar conversa"
                  aria-label="Reiniciar conversa"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <RotateCcw className="w-4 h-4" aria-hidden="true" />
                </button>
                <button
                  type="button"
                  onClick={() => {
                    stopSpeech();
                    setIsOpen(false);
                  }}
                  aria-label="Fechar chat"
                  className="w-8 h-8 rounded-lg flex items-center justify-center text-white/80 hover:text-white hover:bg-white/10 transition-colors"
                >
                  <X className="w-4 h-4" aria-hidden="true" />
                </button>
              </div>
            </div>

            {audioError && (
              <div
                role="status"
                className="px-4 py-2 bg-[#FFF5F2] border-b border-[#E56C53]/30 flex items-center justify-between gap-2 text-xs text-[#7F2918]"
              >
                <span>{audioError}</span>
                <button
                  type="button"
                  onClick={() => setAudioError('')}
                  aria-label="Dispensar aviso de áudio"
                  className="text-[#C44D35] font-semibold shrink-0 hover:underline"
                >
                  Ok
                </button>
              </div>
            )}

            {/* Thread */}
            <div
              className="flex-1 overflow-y-auto p-4 space-y-3 bg-[#F1F7F6]"
              aria-live="polite"
            >
              {messages.map((msg) => {
                const isMsgLoading = isLoadingAudio && activeAudioMsgId === msg.id;
                const isMsgSpeaking = isSpeaking && activeAudioMsgId === msg.id;

                return (
                  <div
                    key={msg.id}
                    className={`flex flex-col ${
                      msg.sender === 'user' ? 'items-end' : 'items-start'
                    }`}
                  >
                    {msg.sender === 'attendant' && (
                      <div className="flex items-center gap-2 mb-1 px-1">
                        <span className="text-[11px] font-semibold text-[#1D645B]">Clara</span>
                        <button
                          type="button"
                          onClick={() => handleReplayMessage(msg)}
                          aria-label={
                            isMsgSpeaking
                              ? 'Parar áudio da Clara'
                              : isMsgLoading
                                ? 'Carregando voz natural da Clara'
                                : 'Ouvir mensagem da Clara em voz natural'
                          }
                          className="inline-flex items-center gap-1 text-[11px] font-medium text-[#4D6068] hover:text-[#1A343E] transition-colors"
                        >
                          {isMsgLoading ? (
                            <>
                              <Loader2
                                className="w-3 h-3 text-[#42897F] animate-spin"
                                aria-hidden="true"
                              />
                              <span>Carregando</span>
                            </>
                          ) : isMsgSpeaking ? (
                            <>
                              <Square
                                className="w-2.5 h-2.5 text-[#C44D35] fill-current"
                                aria-hidden="true"
                              />
                              <span>Parar</span>
                            </>
                          ) : (
                            <>
                              <Volume2 className="w-3 h-3 text-[#C44D35]" aria-hidden="true" />
                              <span>Ouvir</span>
                            </>
                          )}
                        </button>
                      </div>
                    )}

                    <div
                      className={`max-w-[88%] px-4 py-2.5 rounded-2xl text-sm leading-relaxed ${
                        msg.sender === 'user'
                          ? 'bg-[#1A343E] text-white rounded-br-sm'
                          : msg.sender === 'security'
                            ? 'bg-[#FFF5F2] border border-[#E56C53]/60 text-[#7F2918] rounded-bl-sm shadow-2xs'
                            : 'bg-white border border-[#1A343E]/12 text-[#1A272C] rounded-bl-sm shadow-2xs'
                      }`}
                    >
                      {msg.sender === 'security' && (
                        <div className="flex items-center gap-1.5 font-semibold text-[#C44D35] mb-1 text-xs uppercase tracking-wide">
                          <ShieldAlert className="w-4 h-4 shrink-0" aria-hidden="true" />
                          <span>Aviso de Segurança</span>
                        </div>
                      )}
                      {msg.text && <p>{msg.text}</p>}

                      {msg.attachments && msg.attachments.length > 0 && (
                        <div className={`${msg.text ? 'mt-2' : ''} space-y-1.5`}>
                          {msg.attachments.map((att) => (
                            <div
                              key={att.id}
                              className="flex items-center gap-2 rounded-xl bg-white/15 border border-white/20 px-2.5 py-1.5 text-xs"
                            >
                              {att.kind === 'image' && att.previewUrl ? (
                                <img
                                  src={att.previewUrl}
                                  alt={att.name}
                                  className="w-8 h-8 rounded-md object-cover shrink-0 bg-white"
                                />
                              ) : (
                                <FileText
                                  className="w-4 h-4 text-[#F49A87] shrink-0"
                                  aria-hidden="true"
                                />
                              )}
                              <div className="min-w-0">
                                <p className="truncate font-medium">{att.name}</p>
                                <p className="text-[10px] opacity-80">{att.sizeLabel}</p>
                              </div>
                            </div>
                          ))}
                        </div>
                      )}
                    </div>

                    {msg.summary && (
                      <div
                        data-testid="chat-summary-card"
                        className="mt-2.5 w-full rounded-xl bg-white border border-[#42897F]/50 p-4 space-y-3 shadow-xs"
                      >
                        <div className="border-b border-[#1A343E]/10 pb-2">
                          <p className="font-serif text-base font-semibold text-[#1A343E]">
                            Resumo do Atendimento
                          </p>
                          <p className="text-xs text-[#1D645B] font-medium mt-0.5">
                            Em breve estaremos em contato. Obrigada!
                          </p>
                        </div>

                        <dl className="space-y-2 text-xs sm:text-sm text-[#1A272C]">
                          <div>
                            <dt className="font-semibold text-[#4D6068] text-xs uppercase tracking-wide">
                              Nome
                            </dt>
                            <dd className="text-[#1A343E] font-medium">{msg.summary.userName}</dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-[#4D6068] text-xs uppercase tracking-wide">
                              Atendimento(s) marcado(s)
                            </dt>
                            <dd className="text-[#1A343E]">
                              {msg.summary.selectedServices.join(' · ')}
                            </dd>
                          </div>
                          <div>
                            <dt className="font-semibold text-[#4D6068] text-xs uppercase tracking-wide">
                              Informações adicionais
                            </dt>
                            <dd className="text-[#1A272C]">{msg.summary.additionalInfo}</dd>
                          </div>
                          {msg.summary.attachments && msg.summary.attachments.length > 0 && (
                            <div>
                              <dt className="font-semibold text-[#4D6068] text-xs uppercase tracking-wide">
                                Documento(s) / Imagem(ns)
                              </dt>
                              <dd className="text-[#1A343E] mt-1 space-y-1">
                                {msg.summary.attachments.map((att) => (
                                  <div
                                    key={att.id}
                                    className="flex items-center gap-2 text-xs text-[#1A343E]"
                                  >
                                    <FileText
                                      className="w-3.5 h-3.5 text-[#1D645B] shrink-0"
                                      aria-hidden="true"
                                    />
                                    <span className="truncate font-medium">{att.name}</span>
                                    <span className="text-[#4D6068] shrink-0">({att.sizeLabel})</span>
                                  </div>
                                ))}
                              </dd>
                            </div>
                          )}
                        </dl>

                        <a
                          href={msg.summary.whatsappUrl}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="w-full inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#1A343E] hover:bg-[#234552] border border-[#E56C53]/70 transition-colors shadow-xs"
                        >
                          <MessageCircle
                            className="w-4 h-4 text-[#E56C53] shrink-0"
                            aria-hidden="true"
                          />
                          <span>Enviar diretamente para o WhatsApp</span>
                          <ExternalLink className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                        </a>
                      </div>
                    )}
                  </div>
                );
              })}

              {/* Typing Simulation Indicator */}
              {isTyping && (
                <div
                  data-testid="clara-typing-indicator"
                  className="flex flex-col items-start"
                >
                  <span className="text-[11px] font-semibold text-[#1D645B] mb-1 px-1">
                    Clara
                  </span>
                  <div className="px-4 py-2.5 rounded-2xl rounded-bl-sm bg-white border border-[#1A343E]/12 text-xs text-[#4D6068] flex items-center gap-2 shadow-2xs">
                    <span>Clara está digitando</span>
                    <span className="inline-flex gap-1" aria-hidden="true">
                      <span className="w-1.5 h-1.5 rounded-full bg-[#42897F] animate-bounce [animation-delay:-0.2s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#42897F] animate-bounce [animation-delay:-0.1s]" />
                      <span className="w-1.5 h-1.5 rounded-full bg-[#E56C53] animate-bounce" />
                    </span>
                  </div>
                </div>
              )}

              {/* Step 2: Checkable Services Selection */}
              {step === 'choose_services' && !isTyping && (
                <div className="pt-1 space-y-2.5">
                  <div
                    role="group"
                    aria-label="Selecione os atendimentos desejados"
                    className="space-y-2"
                  >
                    {SERVICE_CHOICES.map((choice) => {
                      const isChecked = selectedServices.includes(choice.label);
                      return (
                        <label
                          key={choice.id}
                          className={`flex items-center gap-3 px-3.5 py-2.5 rounded-xl border text-sm font-medium cursor-pointer transition-colors ${
                            isChecked
                              ? 'bg-[#E7F1EF] border-[#42897F] text-[#1A343E]'
                              : 'bg-white border-[#1A343E]/18 text-[#1A272C] hover:border-[#42897F]/60'
                          }`}
                        >
                          <input
                            type="checkbox"
                            checked={isChecked}
                            onChange={() => handleToggleService(choice.label)}
                            className="sr-only"
                          />
                          <span
                            aria-hidden="true"
                            className={`w-5 h-5 rounded-md flex items-center justify-center border shrink-0 transition-colors ${
                              isChecked
                                ? 'bg-[#1D645B] border-[#1D645B] text-white'
                                : 'bg-white border-[#1A343E]/30'
                            }`}
                          >
                            {isChecked && <Check className="w-3.5 h-3.5 stroke-[2.5]" />}
                          </span>
                          <span className="leading-snug">{choice.label}</span>
                        </label>
                      );
                    })}
                  </div>

                  <button
                    type="button"
                    onClick={handleConfirmServices}
                    disabled={selectedServices.length === 0}
                    className="w-full py-2.5 px-4 rounded-xl text-sm font-semibold text-white bg-[#1A343E] hover:bg-[#234552] border border-[#E56C53]/65 disabled:opacity-45 disabled:cursor-not-allowed transition-colors"
                  >
                    Confirmar atendimento{selectedServices.length > 1 ? 's' : ''} (
                    {selectedServices.length})
                  </button>
                </div>
              )}

              {/* Step 4 Footer Actions */}
              {step === 'summary' && !isTyping && (
                <div className="pt-1 flex items-center justify-between gap-2">
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-xs font-semibold text-[#1D645B] hover:underline"
                  >
                    Iniciar novo atendimento
                  </button>
                  <span className="text-xs text-[#4D6068]">Em breve estaremos em contato</span>
                </div>
              )}

              {/* Terminated State Action */}
              {step === 'terminated' && (
                <div
                  data-testid="chat-terminated-banner"
                  className="pt-1 flex items-center justify-between gap-2 rounded-xl bg-white border border-[#E56C53]/45 px-3.5 py-2.5"
                >
                  <span className="text-xs font-medium text-[#7F2918]">
                    Conversa encerrada por segurança.
                  </span>
                  <button
                    type="button"
                    onClick={handleReset}
                    className="text-xs font-semibold text-[#1A343E] hover:text-[#C44D35] shrink-0"
                  >
                    Reiniciar atendimento
                  </button>
                </div>
              )}

              <div ref={scrollEndRef} />
            </div>

            {/* Step 1 Input: Name */}
            {step === 'ask_name' && (
              <form
                onSubmit={handleNameSubmit}
                className="p-3 bg-white border-t border-[#1A343E]/10 space-y-1.5"
              >
                {nameHint && (
                  <p className="text-xs text-[#C44D35] font-medium px-1" role="alert">
                    {nameHint}
                  </p>
                )}
                <div className="flex items-center gap-2">
                  <input
                    type="text"
                    value={nameInput}
                    onChange={(e) => {
                      setNameInput(e.target.value);
                      if (nameHint) setNameHint('');
                    }}
                    disabled={isTyping}
                    placeholder="Escreva seu nome..."
                    aria-label="Seu nome"
                    className="flex-1 px-3.5 py-2.5 rounded-xl border border-[#1A343E]/18 focus:border-[#42897F] text-sm text-[#1A272C] bg-[#F1F7F6]/60 focus:bg-white transition-colors"
                  />
                  <button
                    type="submit"
                    disabled={!nameInput.trim() || isTyping}
                    aria-label="Enviar nome"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#1A343E] text-[#E56C53] hover:bg-[#234552] disabled:opacity-40 transition-colors shrink-0"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}

            {/* Step 3 Input: Write Additional Clinic Details or Attach Document/Image */}
            {step === 'ask_details' && (
              <form
                onSubmit={handleDetailsSubmit}
                className="p-3 bg-white border-t border-[#1A343E]/10 space-y-2"
              >
                {attachmentHint && (
                  <p className="text-xs text-[#C44D35] font-medium px-1" role="alert">
                    {attachmentHint}
                  </p>
                )}

                {pendingAttachments.length > 0 && (
                  <div
                    data-testid="chat-pending-attachments"
                    className="flex flex-wrap gap-1.5"
                  >
                    {pendingAttachments.map((att) => (
                      <div
                        key={att.id}
                        className="inline-flex items-center gap-1.5 pl-2 pr-1.5 py-1 rounded-lg bg-[#F1F7F6] border border-[#42897F]/40 text-xs text-[#1A343E] max-w-full"
                      >
                        {att.kind === 'image' && att.previewUrl ? (
                          <img
                            src={att.previewUrl}
                            alt={att.name}
                            className="w-5 h-5 rounded-sm object-cover shrink-0"
                          />
                        ) : (
                          <FileText
                            className="w-3.5 h-3.5 text-[#1D645B] shrink-0"
                            aria-hidden="true"
                          />
                        )}
                        <span className="truncate max-w-[160px] font-medium">{att.name}</span>
                        <button
                          type="button"
                          onClick={() => handleRemoveAttachment(att.id)}
                          aria-label={`Remover ${att.name}`}
                          className="w-4 h-4 rounded flex items-center justify-center text-[#4D6068] hover:text-[#C44D35]"
                        >
                          <X className="w-3 h-3" aria-hidden="true" />
                        </button>
                      </div>
                    ))}
                  </div>
                )}

                <div className="flex items-end gap-2">
                  <input
                    ref={fileInputRef}
                    type="file"
                    multiple
                    accept=".pdf,.doc,.docx,.png,.jpg,.jpeg,.webp,application/pdf,application/msword,application/vnd.openxmlformats-officedocument.wordprocessingml.document,image/png,image/jpeg,image/webp"
                    onChange={handleFileSelection}
                    className="sr-only"
                    aria-label="Selecionar documento ou imagem"
                  />
                  <button
                    type="button"
                    onClick={() => fileInputRef.current?.click()}
                    disabled={isTyping}
                    title="Enviar documento ou imagem (PDF, DOC, JPG, PNG)"
                    aria-label="Anexar documento ou imagem"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-xl border border-[#1A343E]/18 bg-[#F1F7F6] text-[#1A343E] hover:border-[#42897F] hover:bg-[#E7F1EF] disabled:opacity-40 transition-colors shrink-0"
                  >
                    <Paperclip className="w-4 h-4" aria-hidden="true" />
                  </button>
                  <textarea
                    rows={2}
                    value={detailsInput}
                    onChange={(e) => setDetailsInput(e.target.value)}
                    onKeyDown={(e) => {
                      if (e.key === 'Enter' && !e.shiftKey) {
                        e.preventDefault();
                        handleDetailsSubmit(e);
                      }
                    }}
                    disabled={isTyping}
                    placeholder="Escreva suas informações ou anexe um documento ou imagem..."
                    aria-label="Informações adicionais sobre o atendimento"
                    className="flex-1 px-3.5 py-2 rounded-xl border border-[#1A343E]/18 focus:border-[#42897F] text-sm text-[#1A272C] bg-[#F1F7F6]/60 focus:bg-white transition-colors resize-none"
                  />
                  <button
                    type="submit"
                    disabled={(!detailsInput.trim() && pendingAttachments.length === 0) || isTyping}
                    aria-label="Enviar informações adicionais"
                    className="inline-flex items-center justify-center w-10 h-10 rounded-xl bg-[#1A343E] text-[#E56C53] hover:bg-[#234552] disabled:opacity-40 transition-colors shrink-0"
                  >
                    <Send className="w-4 h-4" aria-hidden="true" />
                  </button>
                </div>
              </form>
            )}
          </motion.div>
        )}
      </AnimatePresence>

      {/* Sticky Floating WhatsApp Icon-Only Trigger */}
      <div
        className={`flex justify-end transition-all duration-200 ${
          suppressTrigger
            ? 'opacity-0 translate-y-3 pointer-events-none'
            : 'opacity-100 translate-y-0'
        }`}
      >
        <button
          type="button"
          onClick={handleToggleOpen}
          aria-expanded={isOpen}
          aria-hidden={suppressTrigger}
          tabIndex={suppressTrigger ? -1 : 0}
          aria-label={
            isOpen
              ? 'Fechar atendimento virtual Clara'
              : 'Abrir atendimento virtual Clara pelo WhatsApp'
          }
          title={
            isOpen
              ? 'Fechar atendimento virtual Clara'
              : 'Atendimento virtual Clara pelo WhatsApp'
          }
          className="inline-flex items-center justify-center w-12 h-12 sm:w-14 sm:h-14 rounded-full text-[#E56C53] bg-[#1A343E] border-2 border-[#E56C53] shadow-lg hover:shadow-xl hover:bg-[#234552] active:scale-[0.96] transition-all duration-200"
        >
          {isOpen ? (
            <X className="w-6 h-6 text-[#E56C53]" aria-hidden="true" />
          ) : (
            <svg
              viewBox="0 0 24 24"
              className="w-7 h-7 fill-current text-[#25D366]"
              aria-hidden="true"
            >
              <path d="M12.04 2C6.58 2 2.13 6.45 2.13 11.91c0 1.75.46 3.45 1.32 4.95L2 22l5.25-1.38c1.45.79 3.08 1.21 4.79 1.21 5.46 0 9.91-4.45 9.91-9.91C21.95 6.45 17.5 2 12.04 2zm5.79 14.09c-.24.68-1.41 1.3-1.95 1.38-.51.08-1.15.11-1.86-.12-.43-.14-.98-.32-1.69-.63-2.97-1.28-4.91-4.27-5.06-4.47-.15-.2-1.21-1.61-1.21-3.07 0-1.46.77-2.18 1.04-2.48.27-.3.59-.38.79-.38.2 0 .39.01.56.01.18.01.42-.07.66.5.24.58.83 2.02.9 2.17.07.15.12.33.02.53-.1.2-.15.33-.3.5-.15.17-.31.38-.44.51-.15.15-.3.31-.13.61.17.3.76 1.25 1.63 2.02 1.12.99 2.06 1.3 2.36 1.45.3.15.47.12.65-.08.18-.2.75-.87.95-1.17.2-.3.4-.25.67-.15.27.1 1.73.82 2.03.97.3.15.5.22.57.34.08.12.08.7-.16 1.38z" />
            </svg>
          )}
        </button>
      </div>
    </div>
  );
}
