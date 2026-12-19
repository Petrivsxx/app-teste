import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildBookingWhatsAppMessage,
  buildCalendarMonth,
  buildWhatsAppUrl,
  filterProfessionalsForService,
  getAvailableTimeSlots,
  isDraftCompleteForStep,
  splitAppointments,
  validateAuthForm,
} from './booking';
import { DENTAL_PROFESSIONALS } from '../data/clinicData';
import type { AppointmentRecord } from '../types/clinic';

test('buildCalendarMonth marks Sundays and past days unavailable', () => {
  const fixedToday = new Date(2026, 11, 15); // Dec 15, 2026 (Tuesday)
  const days = buildCalendarMonth(2026, 11, fixedToday);

  const pastDay = days.find((d) => d.dateISO === '2026-12-10');
  const sundayDay = days.find((d) => d.dateISO === '2026-12-20');
  const futureWeekday = days.find((d) => d.dateISO === '2026-12-22');

  assert.equal(pastDay?.isAvailable, false);
  assert.equal(sundayDay?.isSunday, true);
  assert.equal(sundayDay?.isAvailable, false);
  assert.equal(futureWeekday?.isAvailable, true);
});

test('filterProfessionalsForService matches specialty', () => {
  const pros = filterProfessionalsForService(DENTAL_PROFESSIONALS, 'odontopediatria');
  assert.equal(pros.length, 1);
  assert.equal(pros[0].id, 'equipe-reabilitacao');
});

test('getAvailableTimeSlots disables confirmed booked slots and restricts Saturday to morning', () => {
  const existing: AppointmentRecord[] = [
    {
      id: 'a1',
      serviceId: 'clareamento',
      serviceName: 'Clareamento Dental',
      durationMinutes: 60,
      professionalId: 'dra-watanabe',
      professionalName: 'Dra. Watanabe',
      dateISO: '2026-12-22', // Tuesday
      timeSlot: '10:00',
      notes: '',
      status: 'confirmado',
      createdAt: '2026-12-19T10:00:00Z',
    },
  ];

  const tuesdaySlots = getAvailableTimeSlots('2026-12-22', 'dra-watanabe', existing);
  const slot10 = tuesdaySlots.find((s) => s.slot === '10:00');
  const slot14 = tuesdaySlots.find((s) => s.slot === '14:00');
  assert.equal(slot10?.available, false);
  assert.equal(slot14?.available, true);

  const saturdaySlots = getAvailableTimeSlots('2026-12-26', 'dra-watanabe', existing);
  assert.equal(saturdaySlots.every((s) => Number(s.slot.slice(0, 2)) < 12), true);
});

test('splitAppointments separates upcoming and past appointments correctly', () => {
  const now = new Date(2026, 11, 19, 10, 0);
  const list: AppointmentRecord[] = [
    {
      id: 'past-1',
      serviceId: 'limpeza',
      serviceName: 'Limpeza e Profilaxia',
      durationMinutes: 45,
      professionalId: 'dra-watanabe',
      professionalName: 'Dra. Watanabe',
      dateISO: '2026-10-12',
      timeSlot: '09:15',
      notes: '',
      status: 'concluido',
      createdAt: '2026-10-01T10:00:00Z',
    },
    {
      id: 'cancelled-1',
      serviceId: 'implantes',
      serviceName: 'Implantes Dentários',
      durationMinutes: 60,
      professionalId: 'dra-watanabe',
      professionalName: 'Dra. Watanabe',
      dateISO: '2026-12-25',
      timeSlot: '15:00',
      notes: '',
      status: 'cancelado',
      createdAt: '2026-12-10T10:00:00Z',
    },
    {
      id: 'up-1',
      serviceId: 'clareamento',
      serviceName: 'Clareamento Dental',
      durationMinutes: 60,
      professionalId: 'dra-watanabe',
      professionalName: 'Dra. Watanabe',
      dateISO: '2026-12-24',
      timeSlot: '09:15',
      notes: '',
      status: 'confirmado',
      createdAt: '2026-12-15T10:00:00Z',
    },
  ];

  const { upcoming, past } = splitAppointments(list, now);
  assert.equal(upcoming.length, 1);
  assert.equal(upcoming[0].id, 'up-1');
  assert.equal(past.length, 2);
});

test('buildWhatsAppUrl sanitizes clinic phone number and encodes message', () => {
  const msg = buildBookingWhatsAppMessage(
    {
      serviceName: 'Clareamento Dental',
      professionalName: 'Dra. Watanabe',
      dateISO: '2026-12-24',
      timeSlot: '09:15',
      notes: 'Primeira avaliação',
    },
    'Ana Silva'
  );
  const url = buildWhatsAppUrl(msg);
  assert.ok(url.startsWith('https://wa.me/5543999956695?text='));
  assert.ok(url.includes(encodeURIComponent('Clareamento Dental')));
});

test('isDraftCompleteForStep validates step progression', () => {
  assert.equal(
    isDraftCompleteForStep(
      { serviceId: null, professionalId: null, dateISO: null, timeSlot: null, notes: '' },
      1
    ),
    false
  );
  assert.equal(
    isDraftCompleteForStep(
      { serviceId: 'clareamento', professionalId: 'dra-watanabe', dateISO: '2026-12-24', timeSlot: '10:00', notes: '' },
      4
    ),
    true
  );
});

test('validateAuthForm checks login and signup fields strictly', () => {
  const badSignup = validateAuthForm('signup', {
    name: 'A',
    email: 'invalid',
    phone: '123',
    password: '123',
  });
  assert.equal(badSignup.valid, false);
  assert.ok(badSignup.errors.name);
  assert.ok(badSignup.errors.email);
  assert.ok(badSignup.errors.phone);
  assert.ok(badSignup.errors.password);

  const okLogin = validateAuthForm('login', {
    name: '',
    email: 'paciente@exemplo.com.br',
    phone: '',
    password: 'segura123',
  });
  assert.equal(okLogin.valid, true);
});
