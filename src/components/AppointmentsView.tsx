import { useMemo, useState } from 'react';
import { motion } from 'framer-motion';
import {
  Calendar,
  CalendarPlus,
  CheckCircle2,
  Clock,
  MessageCircle,
  RotateCcw,
  XCircle,
} from 'lucide-react';
import { toast } from 'sonner';
import type { AppointmentRecord, UserProfile } from '../types/clinic';
import {
  buildBookingWhatsAppMessage,
  buildWhatsAppUrl,
  formatDateShortPt,
  splitAppointments,
} from '../utils/booking';
import { AppHeader } from './AppHeader';

interface AppointmentsViewProps {
  user: UserProfile;
  appointments: AppointmentRecord[];
  onBack: () => void;
  onCancelAppointment: (id: string) => void;
  onRebook: (serviceId: string, professionalId: string) => void;
  onStartBooking: () => void;
}

export function AppointmentsView({
  user,
  appointments,
  onBack,
  onCancelAppointment,
  onRebook,
  onStartBooking,
}: AppointmentsViewProps) {
  const [segment, setSegment] = useState<'upcoming' | 'past'>('upcoming');
  const [cancelTargetId, setCancelTargetId] = useState<string | null>(null);

  const { upcoming, past } = useMemo(
    () => splitAppointments(appointments),
    [appointments]
  );

  const list = segment === 'upcoming' ? upcoming : past;

  const confirmCancel = () => {
    if (!cancelTargetId) return;
    onCancelAppointment(cancelTargetId);
    setCancelTargetId(null);
    toast.success('Agendamento cancelado.');
  };

  return (
    <div className="flex min-h-full flex-col bg-[hsl(var(--background))]">
      <AppHeader title="Meus Agendamentos" onBack={onBack} />

      <main className="flex-1 space-y-5 px-5 pt-4 pb-8">
        {/* Segmented Tabs */}
        <div
          role="tablist"
          aria-label="Filtrar agendamentos"
          className="grid grid-cols-2 rounded-2xl bg-[hsl(var(--surface-muted))] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={segment === 'upcoming'}
            onClick={() => setSegment('upcoming')}
            className={`min-h-[44px] rounded-xl text-sm font-semibold tabular-nums transition-all ${
              segment === 'upcoming'
                ? 'bg-[hsl(var(--surface))] text-[hsl(var(--foreground))] app-shadow-card'
                : 'text-[hsl(var(--muted-foreground))]'
            }`}
          >
            Próximos ({upcoming.length})
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={segment === 'past'}
            onClick={() => setSegment('past')}
            className={`min-h-[44px] rounded-xl text-sm font-semibold tabular-nums transition-all ${
              segment === 'past'
                ? 'bg-[hsl(var(--surface))] text-[hsl(var(--foreground))] app-shadow-card'
                : 'text-[hsl(var(--muted-foreground))]'
            }`}
          >
            Anteriores ({past.length})
          </button>
        </div>

        {/* List Content */}
        {list.length === 0 ? (
          <div className="flex flex-col items-center justify-center rounded-[26px] bg-[hsl(var(--surface))] px-6 py-12 text-center app-shadow-card">
            <span className="flex h-14 w-14 items-center justify-center rounded-full bg-[hsl(var(--accent-soft))] text-[hsl(var(--accent-strong))]">
              <Calendar className="h-6 w-6" strokeWidth={1.8} />
            </span>
            <h3 className="mt-4 font-display text-base font-bold text-[hsl(var(--foreground))]">
              {segment === 'upcoming'
                ? 'Nenhum agendamento próximo'
                : 'Nenhum registro anterior'}
            </h3>
            <p className="mt-1.5 text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">
              {segment === 'upcoming'
                ? 'Escolha um serviço e reserve seu próximo horário em poucos passos.'
                : 'Suas consultas concluídas ou canceladas aparecerão aqui.'}
            </p>
            {segment === 'upcoming' && (
              <button
                type="button"
                onClick={onStartBooking}
                className="mt-5 flex min-h-[48px] items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--accent))] px-5 py-3 text-sm font-bold text-[hsl(var(--accent-foreground))] app-shadow-float"
              >
                <CalendarPlus className="h-4 w-4" />
                <span>Agendar consulta</span>
              </button>
            )}
          </div>
        ) : (
          <div className="space-y-3.5">
            {list.map((appt) => {
              const isConfirmed = appt.status === 'confirmado' && segment === 'upcoming';
              const isCancelled = appt.status === 'cancelado';
              const whatsappUrl = buildWhatsAppUrl(
                buildBookingWhatsAppMessage(appt, user.isGuest ? undefined : user.name)
              );

              return (
                <motion.article
                  key={appt.id}
                  layout
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  className="space-y-3.5 rounded-[24px] bg-[hsl(var(--surface))] p-4 app-shadow-card"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div className="min-w-0">
                      <h3 className="font-display text-base font-bold text-[hsl(var(--foreground))]">
                        {appt.serviceName}
                      </h3>
                      <p className="mt-0.5 text-xs text-[hsl(var(--muted-foreground))]">
                        {appt.professionalName}
                      </p>
                    </div>
                    <span
                      className={`inline-flex shrink-0 items-center gap-1 text-xs font-semibold ${
                        isCancelled
                          ? 'text-[hsl(var(--danger))]'
                          : isConfirmed
                          ? 'text-[hsl(var(--accent-strong))]'
                          : 'text-[hsl(var(--success))]'
                      }`}
                    >
                      {isCancelled ? (
                        <XCircle className="h-3.5 w-3.5" />
                      ) : (
                        <CheckCircle2 className="h-3.5 w-3.5" />
                      )}
                      <span>
                        {isCancelled
                          ? 'Cancelado'
                          : isConfirmed
                          ? 'Pré-reservado'
                          : 'Concluído'}
                      </span>
                    </span>
                  </div>

                  <div className="flex flex-wrap items-center gap-4 border-t border-[hsl(var(--border))] pt-3 text-xs font-semibold text-[hsl(var(--foreground))] tabular-nums">
                    <span className="flex items-center gap-1.5">
                      <Calendar className="h-3.5 w-3.5 text-[hsl(var(--accent-strong))]" />
                      {formatDateShortPt(appt.dateISO)}
                    </span>
                    <span className="flex items-center gap-1.5">
                      <Clock className="h-3.5 w-3.5 text-[hsl(var(--accent-strong))]" />
                      {appt.timeSlot} · {appt.durationMinutes} min
                    </span>
                  </div>

                  {appt.notes && (
                    <p className="text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
                      {appt.notes}
                    </p>
                  )}

                  {isConfirmed ? (
                    <div className="space-y-2 pt-1">
                      <a
                        href={whatsappUrl}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--accent))] px-4 py-2.5 text-xs font-bold text-white"
                      >
                        <MessageCircle className="h-4 w-4" />
                        <span>Confirmar no WhatsApp</span>
                      </a>
                      <div className="grid grid-cols-2 gap-2">
                        <button
                          type="button"
                          onClick={() => onRebook(appt.serviceId, appt.professionalId)}
                          className="flex min-h-[46px] items-center justify-center gap-1.5 rounded-2xl bg-[hsl(var(--surface-muted))] px-3 text-xs font-semibold text-[hsl(var(--foreground))]"
                        >
                          <RotateCcw className="h-3.5 w-3.5" />
                          <span>Reagendar</span>
                        </button>
                        <button
                          type="button"
                          onClick={() => setCancelTargetId(appt.id)}
                          className="flex min-h-[46px] items-center justify-center rounded-2xl bg-[hsl(var(--danger-soft))] px-3 text-xs font-semibold text-[hsl(var(--danger))]"
                        >
                          Cancelar
                        </button>
                      </div>
                    </div>
                  ) : (
                    <button
                      type="button"
                      onClick={() => onRebook(appt.serviceId, appt.professionalId)}
                      className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--surface-muted))] px-4 py-2.5 text-xs font-semibold text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent-soft))]"
                    >
                      <RotateCcw className="h-3.5 w-3.5 text-[hsl(var(--accent-strong))]" />
                      <span>Agendar novamente</span>
                    </button>
                  )}
                </motion.article>
              );
            })}
          </div>
        )}
      </main>

      {/* Accessible Cancel Confirmation Dialog */}
      {cancelTargetId && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-4 backdrop-blur-xs sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="cancel-dialog-title"
        >
          <div className="w-full max-w-[420px] space-y-4 rounded-3xl bg-[hsl(var(--surface))] p-6 app-shadow-float">
            <h3
              id="cancel-dialog-title"
              className="font-display text-lg font-bold text-[hsl(var(--foreground))]"
            >
              Cancelar agendamento?
            </h3>
            <p className="text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">
              O horário será liberado e o registro ficará em “Anteriores”.
            </p>
            <div className="grid grid-cols-2 gap-2.5 pt-1">
              <button
                type="button"
                onClick={() => setCancelTargetId(null)}
                className="min-h-[48px] rounded-2xl bg-[hsl(var(--surface-muted))] px-4 text-sm font-semibold text-[hsl(var(--foreground))]"
              >
                Manter
              </button>
              <button
                type="button"
                onClick={confirmCancel}
                className="min-h-[48px] rounded-2xl bg-[hsl(var(--danger))] px-4 text-sm font-bold text-white"
              >
                Confirmar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
