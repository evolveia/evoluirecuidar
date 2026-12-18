export interface BookingFormState {
  fullName: string;
  phone: string;
  email: string;
  visitType: 'Primeira Avaliação' | 'Retorno';
  unit: string;
  service: string;
  professional?: string;
  preferredDate: string;
  preferredPeriod: 'Manhã' | 'Tarde';
}

export type FormErrors = Partial<Record<keyof BookingFormState, string>>;

export const MONTH_NAMES_PT = [
  'Janeiro',
  'Fevereiro',
  'Março',
  'Abril',
  'Maio',
  'Junho',
  'Julho',
  'Agosto',
  'Setembro',
  'Outubro',
  'Novembro',
  'Dezembro',
];

export const WEEKDAYS_PT = ['Dom', 'Seg', 'Ter', 'Qua', 'Qui', 'Sex', 'Sáb'];

export const WEEKDAY_FULL_PT = [
  'Domingo',
  'Segunda-feira',
  'Terça-feira',
  'Quarta-feira',
  'Quinta-feira',
  'Sexta-feira',
  'Sábado',
];

export function formatBrazilianPhone(raw: string): string {
  const digits = raw.replace(/\D/g, '').slice(0, 11);
  if (digits.length === 0) return '';
  if (digits.length <= 2) return `(${digits}`;
  if (digits.length <= 6) return `(${digits.slice(0, 2)}) ${digits.slice(2)}`;
  if (digits.length <= 10) {
    return `(${digits.slice(0, 2)}) ${digits.slice(2, 6)}-${digits.slice(6)}`;
  }
  return `(${digits.slice(0, 2)}) ${digits.slice(2, 7)}-${digits.slice(7)}`;
}

export function toIsoDate(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function formatDateBrLong(isoDate: string): string {
  if (!isoDate) return '';
  const [y, m, d] = isoDate.split('-').map(Number);
  if (!y || !m || !d) return isoDate;
  const dt = new Date(y, m - 1, d);
  const weekday = WEEKDAY_FULL_PT[dt.getDay()];
  return `${weekday}, ${String(d).padStart(2, '0')}/${String(m).padStart(2, '0')}/${y}`;
}

export interface CalendarCell {
  key: string;
  day: number | null;
  iso?: string;
  disabled?: boolean;
  isSunday?: boolean;
  isToday?: boolean;
}

export function buildCalendarCells(
  viewYear: number,
  viewMonth: number,
  today: Date
): CalendarCell[] {
  const firstDayOfMonth = new Date(viewYear, viewMonth, 1);
  const startOffset = firstDayOfMonth.getDay();
  const daysInMonth = new Date(viewYear, viewMonth + 1, 0).getDate();
  const todayIso = toIsoDate(today);

  const cells: CalendarCell[] = [];

  for (let i = 0; i < startOffset; i++) {
    cells.push({ key: `empty-${i}`, day: null });
  }

  for (let day = 1; day <= daysInMonth; day++) {
    const cellDate = new Date(viewYear, viewMonth, day);
    const iso = toIsoDate(cellDate);
    const dayOfWeek = cellDate.getDay();
    const isSunday = dayOfWeek === 0;
    const isPast = cellDate.getTime() < today.getTime();

    cells.push({
      key: iso,
      day,
      iso,
      disabled: isSunday || isPast,
      isSunday,
      isToday: iso === todayIso,
    });
  }

  return cells;
}

export function validateBookingForm(form: BookingFormState): FormErrors {
  const nextErrors: FormErrors = {};
  if (form.fullName.trim().length < 3) {
    nextErrors.fullName = 'Informe seu nome completo.';
  }
  const phoneDigits = form.phone.replace(/\D/g, '');
  if (phoneDigits.length < 10) {
    nextErrors.phone = 'Informe um telefone válido com DDD.';
  }
  if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(form.email.trim())) {
    nextErrors.email = 'Informe um e-mail válido.';
  }
  if (!form.unit) {
    nextErrors.unit = 'Selecione a unidade desejada.';
  }
  if (!form.service) {
    nextErrors.service = 'Selecione o serviço desejado.';
  }
  if (!form.preferredDate) {
    nextErrors.preferredDate = 'Escolha uma data disponível no calendário.';
  }
  return nextErrors;
}

export function compileWhatsAppBooking(
  form: BookingFormState,
  brandName: string,
  whatsappNumber: string
): { compiledText: string; url: string } {
  const formattedDate = formatDateBrLong(form.preferredDate);
  const lines = [
    `Olá equipe ${brandName}, gostaria de verificar disponibilidade de horário para atendimento:`,
    '',
    `• Nome do responsável / paciente: ${form.fullName.trim()}`,
    `• Telefone: ${form.phone.trim()}`,
    `• E-mail: ${form.email.trim()}`,
    `• Unidade: ${form.unit}`,
    `• Tipo de atendimento: ${form.visitType}`,
    `• Especialidade / Serviço: ${form.service}`,
    ...(form.professional ? [`• Profissional de preferência: ${form.professional}`] : []),
    `• Data desejada: ${formattedDate}`,
    `• Horário de preferência: ${form.preferredPeriod}`,
    '',
    'Aguardo retorno da recepção. Muito obrigado(a)!',
  ];

  const compiledText = lines.join('\n');
  const url = `https://wa.me/${whatsappNumber}?text=${encodeURIComponent(compiledText)}`;
  return { compiledText, url };
}
