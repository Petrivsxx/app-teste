export type AppTab = 'inicio' | 'agendar' | 'agendamentos' | 'perfil';

export type BookingStep = 1 | 2 | 3 | 4 | 5;

export type AppointmentStatus = 'confirmado' | 'concluido' | 'cancelado';

export interface UserProfile {
  id: string;
  name: string;
  email: string;
  phone: string;
  isGuest: boolean;
  createdAt: string;
}

export interface DentalService {
  id: string;
  name: string;
  shortDesc: string;
  category: 'destaque' | 'complementar';
  durationMinutes: number;
  image?: string;
  imageAlt?: string;
  iconKey: 'whitening' | 'aligners' | 'implant' | 'scanner' | 'cleaning' | 'pediatric';
}

export interface DentalProfessional {
  id: string;
  name: string;
  role: string;
  credentials: string;
  specialties: string[];
  image?: string;
  imageAlt?: string;
}

export interface PatientReview {
  id: string;
  initials: string;
  name: string;
  rating: number;
  treatment: string;
  comment: string;
}

export interface AppointmentRecord {
  id: string;
  serviceId: string;
  serviceName: string;
  durationMinutes: number;
  professionalId: string;
  professionalName: string;
  dateISO: string; // YYYY-MM-DD
  timeSlot: string; // HH:MM
  notes: string;
  status: AppointmentStatus;
  createdAt: string;
}

export interface BookingDraft {
  serviceId: string | null;
  professionalId: string | null;
  dateISO: string | null;
  timeSlot: string | null;
  notes: string;
}
