import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildCalendarCells,
  compileWhatsAppBooking,
  formatBrazilianPhone,
  formatDateBrLong,
  toIsoDate,
  validateBookingForm,
  type BookingFormState,
} from './booking';

test('formatBrazilianPhone formats 11-digit mobile and 10-digit landline numbers', () => {
  assert.equal(formatBrazilianPhone('91996156672'), '(91) 99615-6672');
  assert.equal(formatBrazilianPhone('9130000000'), '(91) 3000-0000');
  assert.equal(formatBrazilianPhone('91'), '(91');
});

test('toIsoDate and formatDateBrLong format dates consistently', () => {
  const dt = new Date(2026, 11, 14);
  assert.equal(toIsoDate(dt), '2026-12-14');
  assert.equal(formatDateBrLong('2026-12-14'), 'Segunda-feira, 14/12/2026');
});

test('buildCalendarCells disables Sundays and past dates while keeping Saturdays open', () => {
  const today = new Date(2026, 11, 10);
  const cells = buildCalendarCells(2026, 11, today);
  const pastDay = cells.find((c) => c.iso === '2026-12-09');
  const todayCell = cells.find((c) => c.iso === '2026-12-10');
  const saturdayCell = cells.find((c) => c.iso === '2026-12-12');
  const sundayCell = cells.find((c) => c.iso === '2026-12-13');

  assert.equal(pastDay?.disabled, true);
  assert.equal(todayCell?.disabled, false);
  assert.equal(todayCell?.isToday, true);
  assert.equal(saturdayCell?.disabled, false);
  assert.equal(sundayCell?.disabled, true);
});

test('validateBookingForm catches missing/invalid fields and accepts valid input', () => {
  const invalid: BookingFormState = {
    fullName: 'Al',
    phone: '91999',
    email: 'invalid-email',
    visitType: 'Primeira Avaliação',
    unit: '',
    service: '',
    preferredDate: '',
    preferredPeriod: 'Manhã',
  };
  const errors = validateBookingForm(invalid);
  assert.ok(errors.fullName);
  assert.ok(errors.phone);
  assert.ok(errors.email);
  assert.ok(errors.unit);
  assert.ok(errors.service);
  assert.ok(errors.preferredDate);

  const valid: BookingFormState = {
    fullName: 'Mariana Lopes',
    phone: '(91) 99615-6672',
    email: 'mariana@exemplo.com',
    visitType: 'Primeira Avaliação',
    unit: 'Shopping Metrópole Ananindeua',
    service: 'Atendimento para Autismo (TEA)',
    preferredDate: '2026-12-14',
    preferredPeriod: 'Manhã',
  };
  assert.deepEqual(validateBookingForm(valid), {});
});

test('compileWhatsAppBooking targets Shopping units, services, and optional professional', () => {
  const valid: BookingFormState = {
    fullName: 'João Silva',
    phone: '(91) 99615-6672',
    email: 'joao@exemplo.com',
    visitType: 'Retorno',
    unit: 'Shopping Bosque Grão-Pará',
    service: 'Fisioterapia Pediátrica e Neurofuncional',
    professional: 'Dr. André Almeida',
    preferredDate: '2026-12-14',
    preferredPeriod: 'Tarde',
  };
  const { compiledText, url } = compileWhatsAppBooking(
    valid,
    'Clínica Evoluir & Cuidar',
    '5591996156672'
  );
  assert.match(compiledText, /Clínica Evoluir & Cuidar/);
  assert.match(compiledText, /Shopping Bosque Grão-Pará/);
  assert.match(compiledText, /Fisioterapia Pediátrica e Neurofuncional/);
  assert.match(compiledText, /Dr\. André Almeida/);
  assert.ok(url.startsWith('https://wa.me/5591996156672?text='));
});

test('compileWhatsAppBooking encodes Boulevard Shopping Belém and Síndrome de Down options', () => {
  const downBooking: BookingFormState = {
    fullName: 'Ana Paula Costa',
    phone: '(91) 99615-6672',
    email: 'ana@exemplo.com',
    visitType: 'Primeira Avaliação',
    unit: 'Boulevard Shopping Belém',
    service: 'Síndrome de Down e Estimulação Precoce',
    preferredDate: '2026-12-15',
    preferredPeriod: 'Manhã',
  };
  const { compiledText, url } = compileWhatsAppBooking(
    downBooking,
    'Clínica Evoluir & Cuidar',
    '5591996156672'
  );
  assert.match(compiledText, /Síndrome de Down e Estimulação Precoce/);
  assert.match(compiledText, /Boulevard Shopping Belém/);
  assert.ok(url.includes('Boulevard%20Shopping%20Bel%C3%A9m'));
});
