import type { DentalProfessional, DentalService, PatientReview } from '../types/clinic';

export const CLINIC_INFO = {
  name: 'Odontologia Watanabe',
  shortName: 'Watanabe',
  slogan: 'Precisão clínica para um sorriso duradouro.',
  subtitle: 'Atendimento odontológico humanizado e tecnologia digital em Londrina.',
  address: 'R. da Lapa, 266 - Vista Bela, Londrina - PR, 86015-050',
  phoneDisplay: '(43) 99995-6695',
  phoneSanitized: '5543999956695',
  hoursLabel: 'Sob consulta via WhatsApp',
  croLabel: 'CRO-PR',
  educationLabel: 'Formação USP / UNICAMP',
  instagramHandle: '@odontologiawatanabe',
  heroImage: '/src/assets/images/dental_clinic_hero_1797686860737.jpg',
  heroImageAlt: 'Consultório moderno da Odontologia Watanabe em tons branco gelo e azul oceano',
  dentistImage: '/src/assets/images/dentist_portrait_1797686861066.jpg',
  dentistImageAlt: 'Dra. Watanabe, cirurgiã-dentista responsável pela clínica em Londrina',
} as const;

export const DENTAL_SERVICES: DentalService[] = [
  {
    id: 'clareamento',
    name: 'Clareamento Dental',
    shortDesc: 'Protocolo seguro e controlado para luminosidade natural.',
    category: 'destaque',
    durationMinutes: 60,
    image: '/src/assets/images/service_whitening_1797686861647.jpg',
    imageAlt: 'Sala clínica preparada para clareamento dental com LED moderno',
    iconKey: 'whitening',
  },
  {
    id: 'ortodontia-invisivel',
    name: 'Ortodontia Invisível',
    shortDesc: 'Alinhadores transparentes com planejamento digital 3D.',
    category: 'destaque',
    durationMinutes: 45,
    image: '/src/assets/images/service_aligners_1797686861041.jpg',
    imageAlt: 'Alinhadores ortodônticos transparentes sobre superfície de vidro fosco',
    iconKey: 'aligners',
  },
  {
    id: 'implantes',
    name: 'Implantes Dentários',
    shortDesc: 'Reabilitação funcional e estética de alta precisão.',
    category: 'destaque',
    durationMinutes: 60,
    image: '/src/assets/images/service_implant_1797686862021.jpg',
    imageAlt: 'Coroa cerâmica e implante dentário em titânio sobre pedestal branco',
    iconKey: 'implant',
  },
  {
    id: 'scanner-3d',
    name: 'Scanner 3D',
    shortDesc: 'Moldagem digital sem desconforto e diagnóstico ágil.',
    category: 'complementar',
    durationMinutes: 30,
    image: '/src/assets/images/service_scanner_1797686862159.jpg',
    imageAlt: 'Scanner intraoral 3D com modelo digital da arcada dentária no monitor',
    iconKey: 'scanner',
  },
  {
    id: 'limpeza',
    name: 'Limpeza e Profilaxia',
    shortDesc: 'Prevenção periódica e saúde gengival contínua.',
    category: 'complementar',
    durationMinutes: 45,
    iconKey: 'cleaning',
  },
  {
    id: 'odontopediatria',
    name: 'Odontopediatria',
    shortDesc: 'Cuidado acolhedor e preventivo para crianças.',
    category: 'complementar',
    durationMinutes: 40,
    iconKey: 'pediatric',
  },
];

export const DENTAL_PROFESSIONALS: DentalProfessional[] = [
  {
    id: 'dra-watanabe',
    name: 'Dra. Watanabe',
    role: 'Responsável Técnica',
    credentials: 'CRO-PR · Formação USP / UNICAMP',
    specialties: ['clareamento', 'ortodontia-invisivel', 'implantes', 'scanner-3d', 'limpeza'],
    image: CLINIC_INFO.dentistImage,
    imageAlt: CLINIC_INFO.dentistImageAlt,
  },
  {
    id: 'equipe-ortodontia',
    name: 'Equipe de Estética e Alinhadores',
    role: 'Atendimento Clínico Especializado',
    credentials: 'Odontologia Digital · Londrina',
    specialties: ['clareamento', 'ortodontia-invisivel', 'scanner-3d', 'limpeza'],
  },
  {
    id: 'equipe-reabilitacao',
    name: 'Equipe de Reabilitação e Prevenção',
    role: 'Implantodontia e Cuidado Infantil',
    credentials: 'Protocolo Biossegurança · Londrina',
    specialties: ['implantes', 'limpeza', 'odontopediatria', 'scanner-3d'],
  },
];

export const PATIENT_REVIEWS: PatientReview[] = [
  {
    id: 'rev-1',
    initials: 'M.S.',
    name: 'Mariana S.',
    rating: 5,
    treatment: 'Ortodontia Invisível',
    comment: 'Atendimento calmo, transparente e pontual desde a primeira avaliação com scanner 3D.',
  },
  {
    id: 'rev-2',
    initials: 'R.A.',
    name: 'Rafael A.',
    rating: 5,
    treatment: 'Clareamento Dental',
    comment: 'Resultado muito natural e ambiente impecável. Explica cada etapa com segurança.',
  },
  {
    id: 'rev-3',
    initials: 'C.L.',
    name: 'Camila L.',
    rating: 5,
    treatment: 'Limpeza e Profilaxia',
    comment: 'Clínica organizada, rigor na biossegurança e equipe extremamente atenciosa.',
  },
];

export const BASE_TIME_SLOTS = [
  '08:30',
  '09:15',
  '10:00',
  '11:00',
  '14:00',
  '15:00',
  '16:00',
  '17:00',
  '18:00',
] as const;

export const CLINIC_PILLARS = [
  { title: 'Biossegurança', detail: 'Esterilização rigorosa em cada atendimento' },
  { title: 'CRO-PR', detail: 'Responsabilidade técnica certificada' },
  { title: 'Horários flexíveis', detail: 'Confirmação ágil pelo WhatsApp' },
] as const;
