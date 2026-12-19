import type { AppointmentRecord, UserProfile } from '../types/clinic';

const STORAGE_KEYS = {
  user: 'watanabe_user_v1',
  appointments: 'watanabe_appointments_v1',
} as const;

const SEED_APPOINTMENTS: AppointmentRecord[] = [
  {
    id: 'seed-past-limpeza',
    serviceId: 'limpeza',
    serviceName: 'Limpeza e Profilaxia',
    durationMinutes: 45,
    professionalId: 'dra-watanabe',
    professionalName: 'Dra. Watanabe',
    dateISO: '2026-09-18',
    timeSlot: '10:00',
    notes: 'Avaliação de rotina concluída.',
    status: 'concluido',
    createdAt: '2026-09-04T12:00:00.000Z',
  },
];

export function loadStoredUser(): UserProfile | null {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.user);
    if (!raw) return null;
    const parsed = JSON.parse(raw) as UserProfile;
    if (!parsed || typeof parsed.id !== 'string' || typeof parsed.name !== 'string') {
      return null;
    }
    return parsed;
  } catch {
    return null;
  }
}

export function saveStoredUser(user: UserProfile | null): void {
  try {
    if (!user) {
      window.localStorage.removeItem(STORAGE_KEYS.user);
      return;
    }
    window.localStorage.setItem(STORAGE_KEYS.user, JSON.stringify(user));
  } catch {
    // Storage quota or privacy mode fallback
  }
}

export function loadStoredAppointments(): AppointmentRecord[] {
  try {
    const raw = window.localStorage.getItem(STORAGE_KEYS.appointments);
    if (!raw) {
      window.localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(SEED_APPOINTMENTS));
      return SEED_APPOINTMENTS;
    }
    const parsed = JSON.parse(raw) as AppointmentRecord[];
    return Array.isArray(parsed) ? parsed : SEED_APPOINTMENTS;
  } catch {
    return SEED_APPOINTMENTS;
  }
}

export function saveStoredAppointments(appointments: AppointmentRecord[]): void {
  try {
    window.localStorage.setItem(STORAGE_KEYS.appointments, JSON.stringify(appointments));
  } catch {
    // Ignore storage errors silently
  }
}

export function createGuestUser(): UserProfile {
  return {
    id: 'guest',
    name: 'Visitante',
    email: '',
    phone: '',
    isGuest: true,
    createdAt: new Date().toISOString(),
  };
}
