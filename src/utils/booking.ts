import { BASE_TIME_SLOTS, CLINIC_INFO } from '../data/clinicData';
import type { AppointmentRecord, BookingDraft, DentalProfessional } from '../types/clinic';

export interface CalendarDay {
  dateISO: string;
  dayNumber: number;
  inCurrentMonth: boolean;
  isPast: boolean;
  isSunday: boolean;
  isToday: boolean;
  isAvailable: boolean;
}

export function toDateISO(date: Date): string {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, '0');
  const d = String(date.getDate()).padStart(2, '0');
  return `${y}-${m}-${d}`;
}

export function parseDateISO(dateISO: string): Date {
  const [y, m, d] = dateISO.split('-').map(Number);
  return new Date(y, (m || 1) - 1, d || 1);
}

export function formatDateLongPt(dateISO: string): string {
  const date = parseDateISO(dateISO);
  return new Intl.DateTimeFormat('pt-BR', {
    weekday: 'long',
    day: '2-digit',
    month: 'long',
    year: 'numeric',
  }).format(date);
}

export function formatDateShortPt(dateISO: string): string {
  const date = parseDateISO(dateISO);
  return new Intl.DateTimeFormat('pt-BR', {
    day: '2-digit',
    month: 'short',
    year: 'numeric',
  }).format(date);
}

export function formatMonthTitlePt(year: number, monthIndex: number): string {
  const date = new Date(year, monthIndex, 1);
  const formatted = new Intl.DateTimeFormat('pt-BR', {
    month: 'long',
    year: 'numeric',
  }).format(date);
  return formatted.charAt(0).toUpperCase() + formatted.slice(1);
}

export function buildCalendarMonth(
  year: number,
  monthIndex: number,
  today: Date = new Date()
): CalendarDay[] {
  const todayStart = new Date(today.getFullYear(), today.getMonth(), today.getDate());
  const todayISO = toDateISO(todayStart);

  const firstOfMonth = new Date(year, monthIndex, 1);
  const startWeekday = firstOfMonth.getDay(); // 0=Sun
  const daysInMonth = new Date(year, monthIndex + 1, 0).getDate();

  const cells: CalendarDay[] = [];
  const totalCells = Math.ceil((startWeekday + daysInMonth) / 7) * 7;

  for (let i = 0; i < totalCells; i++) {
    const cellDate = new Date(year, monthIndex, i - startWeekday + 1);
    const cellISO = toDateISO(cellDate);
    const inCurrentMonth = cellDate.getMonth() === monthIndex;
    const isPast = cellDate < todayStart;
    const isSunday = cellDate.getDay() === 0;
    const isToday = cellISO === todayISO;
    const isAvailable = inCurrentMonth && !isPast && !isSunday;

    cells.push({
      dateISO: cellISO,
      dayNumber: cellDate.getDate(),
      inCurrentMonth,
      isPast,
      isSunday,
      isToday,
      isAvailable,
    });
  }

  return cells;
}

export function filterProfessionalsForService(
  professionals: DentalProfessional[],
  serviceId: string | null
): DentalProfessional[] {
  if (!serviceId) return professionals;
  return professionals.filter((pro) => pro.specialties.includes(serviceId));
}

export function getAvailableTimeSlots(
  dateISO: string,
  professionalId: string,
  existingAppointments: AppointmentRecord[]
): Array<{ slot: string; available: boolean }> {
  const bookedSlots = new Set(
    existingAppointments
      .filter(
        (appt) =>
          appt.dateISO === dateISO &&
          appt.professionalId === professionalId &&
          appt.status === 'confirmado'
      )
      .map((appt) => appt.timeSlot)
  );

  // Deterministic clinic schedule variation by weekday (Saturday morning only)
  const day = parseDateISO(dateISO).getDay();
  const dailySlots =
    day === 6
      ? BASE_TIME_SLOTS.filter((slot) => Number(slot.slice(0, 2)) < 12)
      : [...BASE_TIME_SLOTS];

  return dailySlots.map((slot) => ({
    slot,
    available: !bookedSlots.has(slot),
  }));
}

export function splitAppointments(
  appointments: AppointmentRecord[],
  now: Date = new Date()
): { upcoming: AppointmentRecord[]; past: AppointmentRecord[] } {
  const todayISO = toDateISO(now);
  const currentTime = `${String(now.getHours()).padStart(2, '0')}:${String(
    now.getMinutes()
  ).padStart(2, '0')}`;

  const upcoming: AppointmentRecord[] = [];
  const past: AppointmentRecord[] = [];

  for (const appt of appointments) {
    const isFutureOrTodayLater =
      appt.dateISO > todayISO || (appt.dateISO === todayISO && appt.timeSlot >= currentTime);

    if (appt.status === 'confirmado' && isFutureOrTodayLater) {
      upcoming.push(appt);
    } else {
      past.push(appt);
    }
  }

  upcoming.sort((a, b) =>
    `${a.dateISO} ${a.timeSlot}`.localeCompare(`${b.dateISO} ${b.timeSlot}`)
  );
  past.sort((a, b) =>
    `${b.dateISO} ${b.timeSlot}`.localeCompare(`${a.dateISO} ${a.timeSlot}`)
  );

  return { upcoming, past };
}

export function isDraftCompleteForStep(draft: BookingDraft, step: 1 | 2 | 3 | 4): boolean {
  if (step === 1) return Boolean(draft.serviceId);
  if (step === 2) return Boolean(draft.serviceId && draft.professionalId);
  if (step === 3) return Boolean(draft.serviceId && draft.professionalId && draft.dateISO);
  return Boolean(
    draft.serviceId && draft.professionalId && draft.dateISO && draft.timeSlot
  );
}

export function buildWhatsAppUrl(message: string): string {
  const sanitizedPhone = CLINIC_INFO.phoneSanitized.replace(/\D/g, '');
  return `https://wa.me/${sanitizedPhone}?text=${encodeURIComponent(message)}`;
}

export function buildBookingWhatsAppMessage(
  appointment: Pick<
    AppointmentRecord,
    'serviceName' | 'professionalName' | 'dateISO' | 'timeSlot' | 'notes'
  >,
  patientName?: string
): string {
  const dateLabel = formatDateShortPt(appointment.dateISO);
  const lines = [
    `Olá, Odontologia Watanabe! Gostaria de confirmar minha pré-reserva:`,
    `• Serviço: ${appointment.serviceName}`,
    `• Profissional: ${appointment.professionalName}`,
    `• Data: ${dateLabel} às ${appointment.timeSlot}`,
  ];
  if (patientName && patientName.trim().length > 0) {
    lines.push(`• Paciente: ${patientName.trim()}`);
  }
  if (appointment.notes.trim().length > 0) {
    lines.push(`• Observação: ${appointment.notes.trim()}`);
  }
  return lines.join('\n');
}

export function validateAuthForm(
  mode: 'login' | 'signup',
  values: { name: string; email: string; phone: string; password: string }
): { valid: boolean; errors: Partial<Record<'name' | 'email' | 'phone' | 'password', string>> } {
  const errors: Partial<Record<'name' | 'email' | 'phone' | 'password', string>> = {};
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

  if (mode === 'signup') {
    if (values.name.trim().length < 2) {
      errors.name = 'Informe seu nome completo.';
    }
    const digits = values.phone.replace(/\D/g, '');
    if (digits.length < 10) {
      errors.phone = 'Informe um WhatsApp válido com DDD.';
    }
  }

  if (!emailRegex.test(values.email.trim())) {
    errors.email = 'Informe um e-mail válido.';
  }

  if (values.password.trim().length < 6) {
    errors.password = 'A senha deve ter pelo menos 6 caracteres.';
  }

  return {
    valid: Object.keys(errors).length === 0,
    errors,
  };
}
