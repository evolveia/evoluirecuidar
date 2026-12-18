import { useEffect, useMemo, useRef, useState } from 'react';
import {
  Calendar,
  ChevronLeft,
  ChevronRight,
  Clock,
  Mail,
  Phone,
  User,
  MessageCircle,
  CheckCircle2,
  ExternalLink,
  MapPin,
  Navigation,
  Stethoscope,
} from 'lucide-react';
import { AnimatePresence, motion } from 'motion/react';
import {
  BOOKING_SERVICE_GROUPS,
  CLINIC_INFO,
  CLINIC_PROFESSIONALS,
  CLINIC_UNITS,
  ClinicUnit,
  MEDICAL_SERVICES,
} from '../data/clinicData';
import {
  BookingFormState,
  FormErrors,
  MONTH_NAMES_PT,
  WEEKDAYS_PT,
  buildCalendarCells,
  compileWhatsAppBooking,
  formatBrazilianPhone,
  formatDateBrLong,
  validateBookingForm,
} from '../utils/booking';
import { ClinicLocationMap } from './ClinicLocationMap';

interface BookingSectionProps {
  preselectedService: string;
  preselectedProfessional?: string;
}

export function BookingSection({
  preselectedService,
  preselectedProfessional = '',
}: BookingSectionProps) {
  const today = useMemo(() => {
    const now = new Date();
    return new Date(now.getFullYear(), now.getMonth(), now.getDate());
  }, []);

  const [selectedUnitId, setSelectedUnitId] = useState<string>(CLINIC_UNITS[0].id);

  const [form, setForm] = useState<BookingFormState>({
    fullName: '',
    phone: '',
    email: '',
    visitType: 'Primeira Avaliação',
    unit: CLINIC_UNITS[0].name,
    service: preselectedService || MEDICAL_SERVICES[0].bookingValue,
    professional: preselectedProfessional,
    preferredDate: '',
    preferredPeriod: 'Manhã',
  });

  const [errors, setErrors] = useState<FormErrors>({});
  const [submittedMessage, setSubmittedMessage] = useState<string | null>(null);
  const [whatsappUrl, setWhatsappUrl] = useState<string | null>(null);

  const [calendarOpen, setCalendarOpen] = useState(false);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const calendarWrapperRef = useRef<HTMLDivElement | null>(null);
  const nameInputRef = useRef<HTMLInputElement | null>(null);

  useEffect(() => {
    if (preselectedService) {
      setForm((prev) => ({ ...prev, service: preselectedService }));
    }
  }, [preselectedService]);

  useEffect(() => {
    setForm((prev) => ({ ...prev, professional: preselectedProfessional }));
  }, [preselectedProfessional]);

  useEffect(() => {
    if (!calendarOpen) return;
    const handleOutside = (e: MouseEvent) => {
      if (
        calendarWrapperRef.current &&
        !calendarWrapperRef.current.contains(e.target as Node)
      ) {
        setCalendarOpen(false);
      }
    };
    const handleKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setCalendarOpen(false);
    };
    document.addEventListener('mousedown', handleOutside);
    window.addEventListener('keydown', handleKey);
    return () => {
      document.removeEventListener('mousedown', handleOutside);
      window.removeEventListener('keydown', handleKey);
    };
  }, [calendarOpen]);

  const calendarCells = useMemo(
    () => buildCalendarCells(viewYear, viewMonth, today),
    [viewYear, viewMonth, today]
  );

  const canGoPrevMonth =
    viewYear > today.getFullYear() ||
    (viewYear === today.getFullYear() && viewMonth > today.getMonth());

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const validationErrors = validateBookingForm(form);
    if (Object.keys(validationErrors).length > 0) {
      setErrors(validationErrors);
      return;
    }

    setErrors({});
    const { compiledText, url } = compileWhatsAppBooking(
      form,
      CLINIC_INFO.brandName,
      CLINIC_INFO.whatsappNumber
    );

    setSubmittedMessage(compiledText);
    setWhatsappUrl(url);

    const anchor = document.createElement('a');
    anchor.href = url;
    anchor.target = '_blank';
    anchor.rel = 'noopener noreferrer';
    anchor.click();
  };

  const updateField = <K extends keyof BookingFormState>(
    key: K,
    value: BookingFormState[K]
  ) => {
    setForm((prev) => ({ ...prev, [key]: value }));
    if (errors[key]) {
      setErrors((prev) => ({ ...prev, [key]: undefined }));
    }
  };

  const handleSelectUnitOnMap = (unit: ClinicUnit) => {
    setSelectedUnitId(unit.id);
    updateField('unit', unit.name);
  };

  const handleUseUnitForBooking = (unit: ClinicUnit) => {
    setSelectedUnitId(unit.id);
    updateField('unit', unit.name);
    document.getElementById('agendamento')?.scrollIntoView({ behavior: 'smooth' });
    window.setTimeout(() => nameInputRef.current?.focus(), 350);
  };

  return (
    <section
      id="contato"
      className="py-20 lg:py-28 bg-[#F1F7F6] border-t border-[#1A343E]/10 scroll-mt-24"
    >
      <div id="agendamento" className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
          {/* Left Column: Title, Booking Guidance & Direct Contact Channels */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-5"
          >
            <p className="text-xs sm:text-sm font-semibold text-[#C44D35] tracking-wide mb-2.5">
              Contato e Agendamento · WhatsApp {CLINIC_INFO.whatsappDisplay}
            </p>
            <h2 className="font-serif text-3xl sm:text-[34px] font-semibold text-[#1A343E] leading-tight">
              Agende Fisioterapia, TEA, Síndrome de Down, Neurodivergência ou Pediatria
            </h2>
            <p className="mt-3.5 text-sm sm:text-base text-[#4D6068] leading-relaxed">
              Escolha a unidade nos shoppings Metrópole, Bosque Grão-Pará ou Boulevard, selecione a especialidade e envie sua solicitação diretamente para o WhatsApp da Clínica Evoluir &amp; Cuidar.
            </p>

            {/* Direct Contact Channels */}
            <div className="mt-6 pt-6 border-t border-[#1A343E]/12 grid grid-cols-1 sm:grid-cols-2 gap-4 text-sm">
              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D645B]">
                  WhatsApp Principal
                </p>
                <a
                  href={`https://wa.me/${CLINIC_INFO.whatsappNumber}`}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[#1A343E] hover:text-[#C44D35] transition-colors tabular-nums"
                >
                  <MessageCircle className="w-4 h-4 text-[#E56C53] shrink-0" aria-hidden="true" />
                  <span>{CLINIC_INFO.whatsappDisplay}</span>
                </a>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D645B]">
                  Telefone Fixo
                </p>
                <a
                  href={CLINIC_INFO.landlineHref}
                  className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[#1A343E] hover:text-[#C44D35] transition-colors tabular-nums"
                >
                  <Phone className="w-4 h-4 text-[#42897F] shrink-0" aria-hidden="true" />
                  <span>{CLINIC_INFO.landlineDisplay}</span>
                </a>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D645B]">
                  E-mail Institucional
                </p>
                <a
                  href={`mailto:${CLINIC_INFO.email}`}
                  className="mt-1 inline-flex items-center gap-1.5 font-semibold text-[#1A343E] hover:text-[#C44D35] transition-colors break-all"
                >
                  <Mail className="w-4 h-4 text-[#E56C53] shrink-0" aria-hidden="true" />
                  <span>{CLINIC_INFO.email}</span>
                </a>
              </div>

              <div>
                <p className="text-[11px] font-semibold uppercase tracking-wider text-[#1D645B]">
                  Horário nas Unidades
                </p>
                <p className="mt-1 inline-flex items-start gap-1.5 text-xs text-[#4D6068] tabular-nums leading-snug">
                  <Clock className="w-4 h-4 text-[#42897F] shrink-0 mt-0.5" aria-hidden="true" />
                  <span>Seg a Sex: 08h–20h · Sáb: 09h–16h</span>
                </p>
              </div>
            </div>
          </motion.div>

          {/* Right Form Card */}
          <motion.div
            initial={{ opacity: 0, y: 18 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, amount: 0.2 }}
            transition={{ duration: 0.5, delay: 0.08, ease: [0.16, 1, 0.3, 1] }}
            className="lg:col-span-7 bg-white rounded-2xl border border-[#1A343E]/14 shadow-sm p-4 sm:p-5 lg:p-6"
          >
            {submittedMessage && whatsappUrl ? (
              <div className="space-y-6 bg-[#F1F7F6] rounded-xl p-6 border border-[#1A343E]/10">
                <div className="flex items-start gap-3.5">
                  <div className="w-11 h-11 rounded-full bg-white border border-[#42897F]/40 text-[#1A343E] flex items-center justify-center shrink-0">
                    <CheckCircle2 className="w-6 h-6 text-[#1D645B]" aria-hidden="true" />
                  </div>
                  <div>
                    <h3 className="font-serif text-2xl font-semibold text-[#1A343E]">
                      Solicitação Pronta para Envio
                    </h3>
                    <p className="text-sm text-[#4D6068] mt-1">
                      Sua mensagem estruturada foi preparada. Caso o WhatsApp não tenha aberto automaticamente, clique no botão abaixo para enviar agora.
                    </p>
                  </div>
                </div>

                <pre className="p-4 sm:p-5 rounded-xl bg-white border border-[#1A343E]/12 text-xs sm:text-sm text-[#1A272C] whitespace-pre-wrap font-sans leading-relaxed">
                  {submittedMessage}
                </pre>

                <div className="flex flex-col sm:flex-row gap-3">
                  <a
                    href={whatsappUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex-1 inline-flex items-center justify-center gap-2 px-6 py-3.5 rounded-xl text-sm sm:text-base font-semibold text-white bg-[#1A343E] border border-[#E56C53]/70 hover:bg-[#234552] shadow-sm transition-colors"
                  >
                    <MessageCircle className="w-5 h-5 text-[#E56C53] shrink-0" aria-hidden="true" />
                    <span>Enviar via WhatsApp {CLINIC_INFO.whatsappDisplay}</span>
                    <ExternalLink className="w-4 h-4 shrink-0" aria-hidden="true" />
                  </a>

                  <button
                    type="button"
                    onClick={() => {
                      setSubmittedMessage(null);
                      setWhatsappUrl(null);
                    }}
                    className="px-5 py-3.5 rounded-xl text-sm font-semibold text-[#1A343E] border border-[#1A343E]/20 bg-white hover:bg-[#F1F7F6] transition-colors"
                  >
                    Editar Dados
                  </button>
                </div>
              </div>
            ) : (
              <form onSubmit={handleSubmit} noValidate className="space-y-3.5">
                {/* Tipo de Atendimento Toggle */}
                <div>
                  <span className="block text-xs font-semibold text-[#1A343E] mb-1.5">
                    Tipo de Atendimento
                  </span>
                  <div className="grid grid-cols-2 gap-1.5 p-1 rounded-lg bg-[#F1F7F6] border border-[#1A343E]/12">
                    {(['Primeira Avaliação', 'Retorno'] as const).map((type) => {
                      const active = form.visitType === type;
                      return (
                        <button
                          key={type}
                          type="button"
                          onClick={() => updateField('visitType', type)}
                          className={`py-2 px-3 rounded-md text-xs sm:text-sm font-semibold transition-all ${
                            active
                              ? 'bg-[#1A343E] text-white shadow-xs'
                              : 'text-[#4D6068] hover:text-[#1A343E]'
                          }`}
                        >
                          {type}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  {/* Nome Completo */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="booking-name"
                      className="block text-xs font-semibold text-[#1A343E] mb-1"
                    >
                      Nome do Responsável ou Paciente
                    </label>
                    <div className="relative">
                      <User
                        className="w-3.5 h-3.5 text-[#4D6068] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        ref={nameInputRef}
                        id="booking-name"
                        type="text"
                        required
                        value={form.fullName}
                        onChange={(e) => updateField('fullName', e.target.value)}
                        placeholder="Ex.: Mariana Lopes"
                        aria-invalid={Boolean(errors.fullName)}
                        className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg border text-xs sm:text-sm text-[#1A272C] placeholder:text-[#4D6068]/60 bg-[#F1F7F6]/65 focus:bg-white transition-colors ${
                          errors.fullName
                            ? 'border-red-500'
                            : 'border-[#1A343E]/18 focus:border-[#42897F]'
                        }`}
                      />
                    </div>
                    {errors.fullName && (
                      <p className="mt-1 text-[11px] text-red-600">{errors.fullName}</p>
                    )}
                  </div>

                  {/* Telefone com DDD */}
                  <div>
                    <label
                      htmlFor="booking-phone"
                      className="block text-xs font-semibold text-[#1A343E] mb-1"
                    >
                      Telefone com DDD
                    </label>
                    <div className="relative">
                      <Phone
                        className="w-3.5 h-3.5 text-[#4D6068] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="booking-phone"
                        type="tel"
                        required
                        value={form.phone}
                        onChange={(e) =>
                          updateField('phone', formatBrazilianPhone(e.target.value))
                        }
                        placeholder="(91) 99999-9999"
                        aria-invalid={Boolean(errors.phone)}
                        className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg border text-xs sm:text-sm tabular-nums text-[#1A272C] placeholder:text-[#4D6068]/60 bg-[#F1F7F6]/65 focus:bg-white transition-colors ${
                          errors.phone
                            ? 'border-red-500'
                            : 'border-[#1A343E]/18 focus:border-[#42897F]'
                        }`}
                      />
                    </div>
                    {errors.phone && (
                      <p className="mt-1 text-[11px] text-red-600">{errors.phone}</p>
                    )}
                  </div>

                  {/* E-mail */}
                  <div>
                    <label
                      htmlFor="booking-email"
                      className="block text-xs font-semibold text-[#1A343E] mb-1"
                    >
                      E-mail
                    </label>
                    <div className="relative">
                      <Mail
                        className="w-3.5 h-3.5 text-[#4D6068] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <input
                        id="booking-email"
                        type="email"
                        required
                        value={form.email}
                        onChange={(e) => updateField('email', e.target.value)}
                        placeholder="seuemail@exemplo.com"
                        aria-invalid={Boolean(errors.email)}
                        className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg border text-xs sm:text-sm text-[#1A272C] placeholder:text-[#4D6068]/60 bg-[#F1F7F6]/65 focus:bg-white transition-colors ${
                          errors.email
                            ? 'border-red-500'
                            : 'border-[#1A343E]/18 focus:border-[#42897F]'
                        }`}
                      />
                    </div>
                    {errors.email && (
                      <p className="mt-1 text-[11px] text-red-600">{errors.email}</p>
                    )}
                  </div>

                  {/* Unidade Desejada */}
                  <div>
                    <label
                      htmlFor="booking-unit"
                      className="block text-xs font-semibold text-[#1A343E] mb-1"
                    >
                      Unidade (Shopping)
                    </label>
                    <select
                      id="booking-unit"
                      value={form.unit}
                      onChange={(e) => {
                        const matched = CLINIC_UNITS.find((u) => u.name === e.target.value);
                        if (matched) setSelectedUnitId(matched.id);
                        updateField('unit', e.target.value);
                      }}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#1A343E]/18 focus:border-[#42897F] text-xs sm:text-sm text-[#1A272C] bg-[#F1F7F6]/65 focus:bg-white transition-colors"
                    >
                      {CLINIC_UNITS.map((unit) => (
                        <option key={unit.id} value={unit.name}>
                          {unit.name}
                        </option>
                      ))}
                    </select>
                  </div>

                  {/* Serviço Desejado */}
                  <div>
                    <label
                      htmlFor="booking-service"
                      className="block text-xs font-semibold text-[#1A343E] mb-1"
                    >
                      Especialidade / Serviço
                    </label>
                    <select
                      id="booking-service"
                      value={form.service}
                      onChange={(e) => updateField('service', e.target.value)}
                      className="w-full px-3.5 py-2.5 rounded-lg border border-[#1A343E]/18 focus:border-[#42897F] text-xs sm:text-sm text-[#1A272C] bg-[#F1F7F6]/65 focus:bg-white transition-colors"
                    >
                      {BOOKING_SERVICE_GROUPS.map((group) => (
                        <optgroup key={group.groupLabel} label={group.groupLabel}>
                          {group.options.map((opt) => (
                            <option key={opt.value} value={opt.value}>
                              {opt.label}
                            </option>
                          ))}
                        </optgroup>
                      ))}
                    </select>
                  </div>

                  {/* Profissional de Preferência */}
                  <div className="sm:col-span-2">
                    <label
                      htmlFor="booking-professional"
                      className="block text-xs font-semibold text-[#1A343E] mb-1"
                    >
                      Profissional de Preferência (Opcional)
                    </label>
                    <div className="relative">
                      <Stethoscope
                        className="w-3.5 h-3.5 text-[#4D6068] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <select
                        id="booking-professional"
                        value={form.professional || ''}
                        onChange={(e) => updateField('professional', e.target.value)}
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-[#1A343E]/18 focus:border-[#42897F] text-xs sm:text-sm text-[#1A272C] bg-[#F1F7F6]/65 focus:bg-white transition-colors"
                      >
                        <option value="">Sem preferência (primeiro horário disponível)</option>
                        {CLINIC_PROFESSIONALS.map((prof) => (
                          <option key={prof.id} value={prof.name}>
                            {prof.name} — {prof.specialty}
                          </option>
                        ))}
                      </select>
                    </div>
                  </div>

                  {/* Custom Smart Calendar Picker */}
                  <div ref={calendarWrapperRef} className="relative">
                    <label
                      htmlFor="booking-date-trigger"
                      className="block text-xs font-semibold text-[#1A343E] mb-1"
                    >
                      Data Desejada
                    </label>
                    <button
                      id="booking-date-trigger"
                      type="button"
                      onClick={() => setCalendarOpen((prev) => !prev)}
                      aria-expanded={calendarOpen}
                      aria-invalid={Boolean(errors.preferredDate)}
                      className={`w-full pl-9 pr-3.5 py-2.5 rounded-lg border text-left text-xs sm:text-sm tabular-nums bg-[#F1F7F6]/65 hover:bg-white transition-colors relative flex items-center justify-between ${
                        errors.preferredDate
                          ? 'border-red-500'
                          : calendarOpen
                          ? 'border-[#42897F] bg-white'
                          : 'border-[#1A343E]/18'
                      }`}
                    >
                      <Calendar
                        className="w-3.5 h-3.5 text-[#4D6068] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <span
                        className={
                          form.preferredDate ? 'text-[#1A272C] truncate' : 'text-[#4D6068]/70'
                        }
                      >
                        {form.preferredDate
                          ? formatDateBrLong(form.preferredDate)
                          : 'Selecione uma data'}
                      </span>
                    </button>
                    {errors.preferredDate && (
                      <p className="mt-1 text-[11px] text-red-600">{errors.preferredDate}</p>
                    )}

                    <AnimatePresence>
                      {calendarOpen && (
                        <motion.div
                          initial={{ opacity: 0, y: 6 }}
                          animate={{ opacity: 1, y: 0 }}
                          exit={{ opacity: 0, y: 4 }}
                          transition={{ duration: 0.16, ease: [0.16, 1, 0.3, 1] }}
                          className="absolute left-0 right-0 sm:right-auto sm:w-[320px] mt-2 z-30 bg-white rounded-2xl border border-[#1A343E]/15 shadow-xl p-4"
                        >
                          <div className="flex items-center justify-between mb-3">
                            <button
                              type="button"
                              onClick={handlePrevMonth}
                              disabled={!canGoPrevMonth}
                              aria-label="Mês anterior"
                              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#1A343E] hover:bg-[#F1F7F6] disabled:opacity-30 disabled:pointer-events-none transition-colors"
                            >
                              <ChevronLeft className="w-4 h-4" aria-hidden="true" />
                            </button>
                            <span className="font-serif text-base font-semibold text-[#1A343E]">
                              {MONTH_NAMES_PT[viewMonth]} {viewYear}
                            </span>
                            <button
                              type="button"
                              onClick={handleNextMonth}
                              aria-label="Próximo mês"
                              className="w-9 h-9 rounded-lg flex items-center justify-center text-[#1A343E] hover:bg-[#F1F7F6] transition-colors"
                            >
                              <ChevronRight className="w-4 h-4" aria-hidden="true" />
                            </button>
                          </div>

                          <div className="grid grid-cols-7 gap-1 text-center text-[11px] font-semibold text-[#4D6068] mb-1.5">
                            {WEEKDAYS_PT.map((wd) => (
                              <span key={wd} className="py-1">
                                {wd}
                              </span>
                            ))}
                          </div>

                          <div className="grid grid-cols-7 gap-1">
                            {calendarCells.map((cell) => {
                              if (!cell.day || !cell.iso) {
                                return <span key={cell.key} className="h-9" />;
                              }
                              const isSelected = form.preferredDate === cell.iso;
                              return (
                                <button
                                  key={cell.key}
                                  type="button"
                                  disabled={cell.disabled}
                                  onClick={() => {
                                    updateField('preferredDate', cell.iso!);
                                    setCalendarOpen(false);
                                  }}
                                  aria-label={`Selecionar ${formatDateBrLong(cell.iso)}`}
                                  className={`h-9 rounded-lg text-xs font-semibold tabular-nums transition-colors ${
                                    isSelected
                                      ? 'bg-[#1A343E] text-white'
                                      : cell.disabled
                                      ? 'text-[#1A272C]/25 cursor-not-allowed'
                                      : cell.isToday
                                      ? 'bg-[#F1F7F6] text-[#1A343E] border border-[#E56C53] hover:bg-[#1A343E] hover:text-white'
                                      : 'text-[#1A272C] hover:bg-[#F1F7F6]'
                                  }`}
                                >
                                  {cell.day}
                                </button>
                              );
                            })}
                          </div>

                          <p className="mt-3 pt-2.5 border-t border-[#1A343E]/10 text-[11px] text-[#4D6068] text-center">
                            Atendimento de segunda a sábado (domingos fechados).
                          </p>
                        </motion.div>
                      )}
                    </AnimatePresence>
                  </div>

                  {/* Horário de Preferência */}
                  <div>
                    <label
                      htmlFor="booking-period"
                      className="block text-xs font-semibold text-[#1A343E] mb-1"
                    >
                      Horário de Preferência
                    </label>
                    <div className="relative">
                      <Clock
                        className="w-3.5 h-3.5 text-[#4D6068] absolute left-3 top-1/2 -translate-y-1/2 pointer-events-none"
                        aria-hidden="true"
                      />
                      <select
                        id="booking-period"
                        value={form.preferredPeriod}
                        onChange={(e) =>
                          updateField(
                            'preferredPeriod',
                            e.target.value as 'Manhã' | 'Tarde'
                          )
                        }
                        className="w-full pl-9 pr-3.5 py-2.5 rounded-lg border border-[#1A343E]/18 focus:border-[#42897F] text-xs sm:text-sm text-[#1A272C] bg-[#F1F7F6]/65 focus:bg-white transition-colors"
                      >
                        <option value="Manhã">Manhã (08h às 12h)</option>
                        <option value="Tarde">Tarde (13h às 20h · seg a sex)</option>
                      </select>
                    </div>
                  </div>
                </div>

                <div className="pt-1.5">
                  <button
                    type="submit"
                    className="w-full inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-semibold text-white bg-[#1A343E] hover:bg-[#234552] border border-[#E56C53]/70 shadow-sm hover:shadow-md active:scale-[0.99] transition-all duration-200"
                  >
                    <MessageCircle className="w-4 h-4 text-[#E56C53] shrink-0" aria-hidden="true" />
                    <span>Solicitar Agendamento via WhatsApp</span>
                  </button>
                  <p className="mt-2 text-[11px] text-center text-[#4D6068]">
                    Agendamentos confirmados diretamente pela equipe {CLINIC_INFO.brandName} no WhatsApp {CLINIC_INFO.whatsappDisplay}.
                  </p>
                </div>
              </form>
            )}
          </motion.div>
        </div>

        {/* Horizontal 3-Column Shopping Units Strip Above the Map */}
        <div
          id="unidades"
          className="mt-12 scroll-mt-24 bg-[#1A343E] text-white rounded-2xl p-6 sm:p-8 shadow-sm border border-[#42897F]/40"
        >
          <div className="flex flex-col md:flex-row md:items-end justify-between gap-4 pb-6 border-b border-white/15">
            <div>
              <p className="text-xs font-semibold uppercase tracking-wider text-[#F49A87]">
                Localização Estratégica em Shoppings
              </p>
              <h3 className="font-serif text-2xl sm:text-3xl font-semibold text-white mt-1.5 leading-snug">
                Unidades nos Shoppings Metrópole, Bosque Grão-Pará e Boulevard
              </h3>
              <p className="mt-2 text-xs sm:text-sm text-white/80 leading-relaxed max-w-2xl">
                Selecione uma unidade abaixo para centralizar o mapa logo abaixo ou trace sua rota diretamente pelo Google Maps.
              </p>
            </div>

            <a
              href={`https://wa.me/${CLINIC_INFO.whatsappNumber}?text=${encodeURIComponent(
                'Olá! Gostaria de informações sobre horários e localização nas unidades Metrópole, Bosque Grão-Pará ou Boulevard da Clínica Evoluir & Cuidar.'
              )}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-xs sm:text-sm font-semibold text-white bg-[#E56C53] hover:bg-[#D1573E] transition-colors shadow-xs whitespace-nowrap shrink-0"
            >
              <MessageCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
              <span>Confirmar Horário via WhatsApp</span>
            </a>
          </div>

          <div className="mt-6 grid grid-cols-1 md:grid-cols-3 gap-4">
            {CLINIC_UNITS.map((unit) => {
              const isActive = unit.id === selectedUnitId;
              return (
                <div
                  key={unit.id}
                  className={`rounded-xl border p-4 sm:p-5 flex flex-col justify-between gap-3 transition-colors ${
                    isActive
                      ? 'bg-white/[0.11] border-[#E56C53]'
                      : 'bg-white/[0.04] border-white/14 hover:border-[#43A095]'
                  }`}
                >
                  <div className="space-y-2">
                    <div className="flex items-start justify-between gap-2">
                      <button
                        type="button"
                        onClick={() => handleSelectUnitOnMap(unit)}
                        aria-pressed={isActive}
                        className="text-left font-serif text-base sm:text-lg font-semibold text-white hover:text-[#F49A87] transition-colors"
                      >
                        {unit.name}
                      </button>
                    </div>
                    <p className="text-xs sm:text-sm text-white/85 flex items-start gap-2">
                      <MapPin className="w-4 h-4 text-[#E56C53] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{unit.address}</span>
                    </p>
                    <p className="text-xs text-white/75 flex items-start gap-2 tabular-nums">
                      <Clock className="w-4 h-4 text-[#43A095] shrink-0 mt-0.5" aria-hidden="true" />
                      <span>{unit.hours}</span>
                    </p>
                  </div>

                  <div className="pt-3 border-t border-white/10 flex items-center justify-between gap-3">
                    <button
                      type="button"
                      onClick={() => handleSelectUnitOnMap(unit)}
                      className={`text-xs font-semibold transition-colors ${
                        isActive ? 'text-[#F49A87]' : 'text-white/80 hover:text-[#F49A87]'
                      }`}
                    >
                      {isActive ? 'Exibindo no mapa' : 'Ver no mapa'}
                    </button>
                    <a
                      href={unit.mapsUrl}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 text-xs font-semibold text-[#8EE0D6] hover:text-white transition-colors whitespace-nowrap"
                    >
                      <Navigation className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
                      <span>Google Maps</span>
                    </a>
                  </div>
                </div>
              );
            })}
          </div>
        </div>

        {/* Full-Width Keyless Google Maps Directly Below Horizontal Units */}
        <ClinicLocationMap
          selectedUnitId={selectedUnitId}
          onSelectUnit={handleSelectUnitOnMap}
          onUseUnitForBooking={handleUseUnitForBooking}
        />
      </div>
    </section>
  );
}
