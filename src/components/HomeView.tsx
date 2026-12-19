import {
  ArrowRight,
  CalendarPlus,
  ChevronRight,
  Clock,
  Copy,
  Instagram,
  MapPin,
  MessageCircle,
  Phone,
  Star,
} from 'lucide-react';
import { motion } from 'framer-motion';
import { toast } from 'sonner';
import {
  CLINIC_INFO,
  CLINIC_PILLARS,
  DENTAL_SERVICES,
  PATIENT_REVIEWS,
} from '../data/clinicData';
import type { DentalService, UserProfile } from '../types/clinic';
import { buildWhatsAppUrl } from '../utils/booking';
import { ClinicImage } from './ClinicImage';
import { ServiceIcon } from './ServiceIcon';

interface HomeViewProps {
  user: UserProfile;
  onStartBooking: (serviceId?: string) => void;
  onOpenAppointments: () => void;
  upcomingCount: number;
}

export function HomeView({
  user,
  onStartBooking,
  onOpenAppointments,
  upcomingCount,
}: HomeViewProps) {
  const featuredServices = DENTAL_SERVICES.filter((s) => s.category === 'destaque');
  const extraServices = DENTAL_SERVICES.filter((s) => s.category === 'complementar');

  const generalWhatsAppUrl = buildWhatsAppUrl(
    'Olá, Odontologia Watanabe! Gostaria de agendar uma avaliação ou tirar uma dúvida.'
  );

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(CLINIC_INFO.address);
      toast.success('Endereço copiado.');
    } catch {
      toast.error('Não foi possível copiar o endereço.');
    }
  };

  const renderServiceMeta = (service: DentalService) => (
    <span className="text-xs font-medium text-[hsl(var(--muted-foreground))] tabular-nums">
      {service.durationMinutes} min · Avaliação
    </span>
  );

  return (
    <div className="flex flex-col bg-[hsl(var(--background))] pb-6">
      {/* Compact Sticky Brand Header */}
      <header className="sticky top-0 z-30 flex h-14 items-center justify-between gap-3 border-b border-[hsl(var(--border))] bg-[hsl(var(--background))]/92 px-5 backdrop-blur-md">
        <span className="whitespace-nowrap font-display text-[17px] font-extrabold tracking-tight text-[hsl(var(--foreground))]">
          Odontologia Watanabe
        </span>
        <a
          href={generalWhatsAppUrl}
          target="_blank"
          rel="noopener noreferrer"
          aria-label="Conversar no WhatsApp"
          className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--accent-soft))] text-[hsl(var(--accent-strong))] transition-colors hover:bg-[hsl(var(--accent))] hover:text-white"
        >
          <MessageCircle className="h-[19px] w-[19px]" strokeWidth={2} />
        </a>
      </header>

      <main className="space-y-8 px-5 pt-5">
        {/* Hero Card */}
        <section aria-labelledby="hero-heading" className="space-y-4">
          <div className="flex items-baseline justify-between gap-2">
            <p className="text-sm font-medium text-[hsl(var(--muted-foreground))]">
              Olá, {user.isGuest ? 'visitante' : user.name.split(' ')[0]}
            </p>
            {upcomingCount > 0 && (
              <button
                type="button"
                onClick={onOpenAppointments}
                className="whitespace-nowrap text-xs font-semibold text-[hsl(var(--accent-strong))] hover:underline"
              >
                {upcomingCount} {upcomingCount === 1 ? 'consulta próxima' : 'consultas próximas'}
              </button>
            )}
          </div>

          <div className="overflow-hidden rounded-[28px] bg-[hsl(var(--surface))] app-shadow-card">
            <div className="relative h-[220px] w-full overflow-hidden">
              <ClinicImage
                src={CLINIC_INFO.heroImage}
                alt={CLINIC_INFO.heroImageAlt}
                className="h-full w-full object-cover"
                fallbackLabel={CLINIC_INFO.name}
              />
            </div>

            <div className="space-y-4 p-5">
              <div className="space-y-1.5">
                <h1
                  id="hero-heading"
                  className="font-display text-[26px] font-extrabold leading-[1.12] tracking-tight text-[hsl(var(--foreground))] [text-wrap:balance]"
                >
                  {CLINIC_INFO.slogan}
                </h1>
                <p className="text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">
                  {CLINIC_INFO.subtitle}
                </p>
              </div>

              <div className="space-y-2.5 pt-1">
                <a
                  href={generalWhatsAppUrl}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--accent))] px-5 py-3 text-sm font-bold text-[hsl(var(--accent-foreground))] app-shadow-float transition-all hover:bg-[hsl(var(--accent-strong))] active:scale-[0.98]"
                >
                  <MessageCircle className="h-4 w-4" strokeWidth={2.2} />
                  <span className="whitespace-nowrap">Conversar no WhatsApp</span>
                </a>
                <button
                  type="button"
                  onClick={() => onStartBooking()}
                  className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--surface-muted))] px-5 py-3 text-sm font-semibold text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--accent-soft))] active:scale-[0.98]"
                >
                  <CalendarPlus className="h-4 w-4 text-[hsl(var(--accent-strong))]" strokeWidth={2} />
                  <span className="whitespace-nowrap">Agendar pelo aplicativo</span>
                </button>
              </div>
            </div>
          </div>

          {/* Clean unboxed clinical pillars */}
          <div className="grid grid-cols-3 gap-2 pt-1 text-center">
            {CLINIC_PILLARS.map((pillar) => (
              <div key={pillar.title} className="space-y-0.5 px-1">
                <p className="font-display text-xs font-bold text-[hsl(var(--foreground))]">
                  {pillar.title}
                </p>
                <p className="text-[11px] leading-tight text-[hsl(var(--muted-foreground))]">
                  {pillar.detail}
                </p>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Services */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          aria-labelledby="featured-services-heading"
          className="space-y-3.5"
        >
          <div className="flex items-end justify-between gap-2">
            <h2
              id="featured-services-heading"
              className="font-display text-xl font-bold tracking-tight text-[hsl(var(--foreground))]"
            >
              Especialidades
            </h2>
            <button
              type="button"
              onClick={() => onStartBooking()}
              className="whitespace-nowrap text-xs font-semibold text-[hsl(var(--accent-strong))]"
            >
              Ver agenda
            </button>
          </div>

          <div className="space-y-3.5">
            {featuredServices.map((service) => (
              <button
                key={service.id}
                type="button"
                onClick={() => onStartBooking(service.id)}
                className="group flex w-full flex-col overflow-hidden rounded-[24px] bg-[hsl(var(--surface))] text-left app-shadow-card transition-transform active:scale-[0.99]"
              >
                {service.image && (
                  <div className="relative h-[168px] w-full overflow-hidden">
                    <ClinicImage
                      src={service.image}
                      alt={service.imageAlt || service.name}
                      loading="lazy"
                      className="h-full w-full object-cover transition-transform duration-500 group-hover:scale-[1.03]"
                      fallbackLabel={service.name}
                    />
                  </div>
                )}
                <div className="flex w-full items-center justify-between gap-3 p-4">
                  <div className="min-w-0 space-y-1">
                    <div className="flex items-center gap-2 text-[hsl(var(--foreground))]">
                      <ServiceIcon
                        iconKey={service.iconKey}
                        className="h-4 w-4 shrink-0 text-[hsl(var(--accent-strong))]"
                      />
                      <h3 className="truncate font-display text-base font-bold">
                        {service.name}
                      </h3>
                    </div>
                    <p className="text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
                      {service.shortDesc}
                    </p>
                    <div className="pt-0.5">{renderServiceMeta(service)}</div>
                  </div>
                  <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--surface-muted))] text-[hsl(var(--foreground))] transition-colors group-hover:bg-[hsl(var(--accent-soft))] group-hover:text-[hsl(var(--accent-strong))]">
                    <ChevronRight className="h-5 w-5" />
                  </span>
                </div>
              </button>
            ))}
          </div>
        </motion.section>

        {/* Additional Services */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          aria-labelledby="extra-services-heading"
          className="space-y-3.5"
        >
          <h2
            id="extra-services-heading"
            className="font-display text-xl font-bold tracking-tight text-[hsl(var(--foreground))]"
          >
            Diagnóstico e prevenção
          </h2>

          <div className="space-y-3">
            {extraServices.map((service) => (
              <button
                key={service.id}
                type="button"
                onClick={() => onStartBooking(service.id)}
                className="flex w-full items-center gap-3.5 rounded-[22px] bg-[hsl(var(--surface))] p-3.5 text-left app-shadow-card transition-transform active:scale-[0.99]"
              >
                {service.image ? (
                  <div className="h-16 w-20 shrink-0 overflow-hidden rounded-2xl">
                    <ClinicImage
                      src={service.image}
                      alt={service.imageAlt || service.name}
                      loading="lazy"
                      className="h-full w-full object-cover"
                      fallbackLabel={service.name}
                    />
                  </div>
                ) : (
                  <span className="flex h-16 w-20 shrink-0 items-center justify-center rounded-2xl bg-[hsl(var(--accent-soft))] text-[hsl(var(--accent-strong))]">
                    <ServiceIcon iconKey={service.iconKey} className="h-6 w-6" />
                  </span>
                )}
                <div className="min-w-0 flex-1 space-y-0.5">
                  <h3 className="truncate font-display text-[15px] font-bold text-[hsl(var(--foreground))]">
                    {service.name}
                  </h3>
                  <p className="line-clamp-2 text-xs leading-snug text-[hsl(var(--muted-foreground))]">
                    {service.shortDesc}
                  </p>
                  {renderServiceMeta(service)}
                </div>
                <ChevronRight className="h-4 w-4 shrink-0 text-[hsl(var(--muted-foreground))]" />
              </button>
            ))}
          </div>
        </motion.section>

        {/* About the Dentist */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          aria-labelledby="about-heading"
          className="overflow-hidden rounded-[28px] bg-[hsl(var(--surface))] app-shadow-card"
        >
          <div className="relative h-[300px] w-full overflow-hidden">
            <ClinicImage
              src={CLINIC_INFO.dentistImage}
              alt={CLINIC_INFO.dentistImageAlt}
              loading="lazy"
              className="h-full w-full object-cover object-top"
              fallbackLabel="Dra. Watanabe"
            />
          </div>
          <div className="space-y-3 p-5">
            <p className="text-xs font-semibold text-[hsl(var(--accent-strong))]">
              {CLINIC_INFO.croLabel} · {CLINIC_INFO.educationLabel}
            </p>
            <h2
              id="about-heading"
              className="font-display text-2xl font-extrabold tracking-tight text-[hsl(var(--foreground))]"
            >
              Dra. Watanabe
            </h2>
            <p className="text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">
              Atendimento ético e planejado em cada detalhe. Formação consolidada em odontologia
              estética, reabilitação e diagnóstico digital com foco no conforto de cada paciente.
            </p>
            <button
              type="button"
              onClick={() => onStartBooking()}
              className="mt-1 inline-flex min-h-[48px] items-center gap-2 rounded-2xl bg-[hsl(var(--surface-muted))] px-4 py-2.5 text-sm font-semibold text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--accent-soft))]"
            >
              <span>Solicitar avaliação</span>
              <ArrowRight className="h-4 w-4 text-[hsl(var(--accent-strong))]" />
            </button>
          </div>
        </motion.section>

        {/* Patient Testimonials */}
        <motion.section
          initial={{ opacity: 0, y: 14 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true, amount: 0.2 }}
          transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
          aria-labelledby="reviews-heading"
          className="space-y-3.5"
        >
          <h2
            id="reviews-heading"
            className="font-display text-xl font-bold tracking-tight text-[hsl(var(--foreground))]"
          >
            Experiências de pacientes
          </h2>

          <div className="no-scrollbar -mx-5 flex gap-3 overflow-x-auto px-5 pb-1">
            {PATIENT_REVIEWS.map((review) => (
              <article
                key={review.id}
                className="flex w-[268px] shrink-0 flex-col justify-between gap-4 rounded-[24px] bg-[hsl(var(--surface))] p-5 app-shadow-card"
              >
                <div className="space-y-2.5">
                  <div className="flex items-center gap-0.5 text-sky-500" aria-label={`${review.rating} de 5 estrelas`}>
                    {Array.from({ length: review.rating }).map((_, idx) => (
                      <Star key={idx} className="h-3.5 w-3.5 fill-current" />
                    ))}
                  </div>
                  <p className="text-sm leading-relaxed text-[hsl(var(--foreground))]">
                    “{review.comment}”
                  </p>
                </div>
                <div className="flex items-center gap-3 pt-1">
                  <span className="flex h-9 w-9 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--accent-soft))] font-display text-xs font-bold text-[hsl(var(--accent-strong))]">
                    {review.initials}
                  </span>
                  <div className="min-w-0">
                    <p className="truncate text-xs font-bold text-[hsl(var(--foreground))]">
                      {review.name}
                    </p>
                    <p className="truncate text-[11px] text-[hsl(var(--muted-foreground))]">
                      {review.treatment}
                    </p>
                  </div>
                </div>
              </article>
            ))}
          </div>
        </motion.section>

        {/* Contact & Location */}
        <section
          id="contato"
          aria-labelledby="contact-heading"
          className="space-y-4 rounded-[28px] bg-[hsl(var(--surface))] p-5 app-shadow-card"
        >
          <div className="space-y-1">
            <h2
              id="contact-heading"
              className="font-display text-xl font-bold tracking-tight text-[hsl(var(--foreground))]"
            >
              Atendimento em Londrina
            </h2>
            <p className="text-sm text-[hsl(var(--muted-foreground))]">
              Tire dúvidas e confirme seu horário diretamente com nossa equipe.
            </p>
          </div>

          <div className="space-y-3 border-t border-[hsl(var(--border))] pt-4 text-sm">
            <div className="flex items-start justify-between gap-3">
              <div className="flex items-start gap-2.5">
                <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--accent-strong))]" />
                <span className="leading-snug text-[hsl(var(--foreground))]">
                  {CLINIC_INFO.address}
                </span>
              </div>
              <button
                type="button"
                onClick={handleCopyAddress}
                aria-label="Copiar endereço"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--surface-muted))] text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent-soft))]"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>

            <div className="flex items-center gap-2.5">
              <Clock className="h-4 w-4 shrink-0 text-[hsl(var(--accent-strong))]" />
              <span className="text-[hsl(var(--muted-foreground))]">
                Horários: {CLINIC_INFO.hoursLabel}
              </span>
            </div>
          </div>

          <div className="space-y-2.5 pt-1">
            <a
              href={generalWhatsAppUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--accent))] px-5 py-3 text-sm font-bold text-[hsl(var(--accent-foreground))] app-shadow-float transition-colors hover:bg-[hsl(var(--accent-strong))]"
            >
              <MessageCircle className="h-4 w-4" strokeWidth={2.2} />
              <span>Conversar no WhatsApp</span>
            </a>
            <div className="grid grid-cols-2 gap-2.5">
              <a
                href={`tel:+${CLINIC_INFO.phoneSanitized}`}
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--surface-muted))] px-3 py-2.5 text-xs font-semibold text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--accent-soft))]"
              >
                <Phone className="h-4 w-4 text-[hsl(var(--accent-strong))]" />
                <span className="tabular-nums">{CLINIC_INFO.phoneDisplay}</span>
              </a>
              <a
                href="https://instagram.com/odontologiawatanabe"
                target="_blank"
                rel="noopener noreferrer"
                className="flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--surface-muted))] px-3 py-2.5 text-xs font-semibold text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--accent-soft))]"
              >
                <Instagram className="h-4 w-4 text-[hsl(var(--accent-strong))]" />
                <span>Instagram</span>
              </a>
            </div>
          </div>

          <p className="border-t border-[hsl(var(--border))] pt-4 text-center text-xs text-[hsl(var(--muted-foreground))]">
            {CLINIC_INFO.name} · {CLINIC_INFO.croLabel}
          </p>
        </section>
      </main>
    </div>
  );
}
