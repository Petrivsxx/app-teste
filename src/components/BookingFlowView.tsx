import { useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'framer-motion';
import {
  Calendar,
  Check,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  Clock,
  MapPin,
  MessageCircle,
  UserCheck,
} from 'lucide-react';
import { toast } from 'sonner';
import { CLINIC_INFO, DENTAL_PROFESSIONALS, DENTAL_SERVICES } from '../data/clinicData';
import type {
  AppointmentRecord,
  BookingDraft,
  BookingStep,
  UserProfile,
} from '../types/clinic';
import {
  buildBookingWhatsAppMessage,
  buildCalendarMonth,
  buildWhatsAppUrl,
  filterProfessionalsForService,
  formatDateLongPt,
  formatDateShortPt,
  formatMonthTitlePt,
  getAvailableTimeSlots,
  isDraftCompleteForStep,
} from '../utils/booking';
import { AppHeader } from './AppHeader';
import { ClinicImage } from './ClinicImage';
import { ServiceIcon } from './ServiceIcon';

interface BookingFlowViewProps {
  user: UserProfile;
  draft: BookingDraft;
  step: BookingStep;
  existingAppointments: AppointmentRecord[];
  onUpdateDraft: (patch: Partial<BookingDraft>) => void;
  onChangeStep: (step: BookingStep, direction: 1 | -1) => void;
  onConfirmAppointment: (appointment: AppointmentRecord) => void;
  onExitToHome: () => void;
  onGoToAppointments: () => void;
  slideDirection: 1 | -1;
}

const STEP_TITLES: Record<BookingStep, string> = {
  1: 'Escolher serviço',
  2: 'Escolher profissional',
  3: 'Escolher data',
  4: 'Escolher horário',
  5: 'Confirmação',
};

const WEEKDAYS = ['D', 'S', 'T', 'Q', 'Q', 'S', 'S'];

export function BookingFlowView({
  user,
  draft,
  step,
  existingAppointments,
  onUpdateDraft,
  onChangeStep,
  onConfirmAppointment,
  onExitToHome,
  onGoToAppointments,
  slideDirection,
}: BookingFlowViewProps) {
  const today = useMemo(() => new Date(), []);
  const [calendarYear, setCalendarYear] = useState(today.getFullYear());
  const [calendarMonth, setCalendarMonth] = useState(today.getMonth());
  const [confirmedRecord, setConfirmedRecord] = useState<AppointmentRecord | null>(null);

  const selectedService = DENTAL_SERVICES.find((s) => s.id === draft.serviceId) ?? null;
  const availablePros = useMemo(
    () => filterProfessionalsForService(DENTAL_PROFESSIONALS, draft.serviceId),
    [draft.serviceId]
  );
  const selectedProfessional =
    DENTAL_PROFESSIONALS.find((p) => p.id === draft.professionalId) ?? null;

  const calendarDays = useMemo(
    () => buildCalendarMonth(calendarYear, calendarMonth, today),
    [calendarYear, calendarMonth, today]
  );

  const timeSlots = useMemo(() => {
    if (!draft.dateISO || !draft.professionalId) return [];
    return getAvailableTimeSlots(draft.dateISO, draft.professionalId, existingAppointments);
  }, [draft.dateISO, draft.professionalId, existingAppointments]);

  const canGoPrevMonth =
    calendarYear > today.getFullYear() ||
    (calendarYear === today.getFullYear() && calendarMonth > today.getMonth());

  const handleBack = () => {
    if (confirmedRecord) {
      onExitToHome();
      return;
    }
    if (step > 1) {
      onChangeStep((step - 1) as BookingStep, -1);
    } else {
      onExitToHome();
    }
  };

  const handlePrevMonth = () => {
    if (!canGoPrevMonth) return;
    if (calendarMonth === 0) {
      setCalendarYear((y) => y - 1);
      setCalendarMonth(11);
    } else {
      setCalendarMonth((m) => m - 1);
    }
  };

  const handleNextMonth = () => {
    if (calendarMonth === 11) {
      setCalendarYear((y) => y + 1);
      setCalendarMonth(0);
    } else {
      setCalendarMonth((m) => m + 1);
    }
  };

  const handleSelectService = (serviceId: string) => {
    const matchingPros = filterProfessionalsForService(DENTAL_PROFESSIONALS, serviceId);
    const keepPro = matchingPros.some((p) => p.id === draft.professionalId);
    onUpdateDraft({
      serviceId,
      professionalId: keepPro ? draft.professionalId : matchingPros[0]?.id ?? null,
      timeSlot: null,
    });
    onChangeStep(2, 1);
  };

  const handleSelectProfessional = (professionalId: string) => {
    onUpdateDraft({ professionalId, timeSlot: null });
    onChangeStep(3, 1);
  };

  const handleFinalizeBooking = () => {
    if (!selectedService || !selectedProfessional || !draft.dateISO || !draft.timeSlot) {
      toast.error('Complete todas as etapas antes de confirmar.');
      return;
    }

    const record: AppointmentRecord = {
      id: `apt-${Date.now()}`,
      serviceId: selectedService.id,
      serviceName: selectedService.name,
      durationMinutes: selectedService.durationMinutes,
      professionalId: selectedProfessional.id,
      professionalName: selectedProfessional.name,
      dateISO: draft.dateISO,
      timeSlot: draft.timeSlot,
      notes: draft.notes.trim(),
      status: 'confirmado',
      createdAt: new Date().toISOString(),
    };

    onConfirmAppointment(record);
    setConfirmedRecord(record);
    toast.success('Pré-agendamento salvo com sucesso!');
  };

  const whatsappConfirmUrl = confirmedRecord
    ? buildWhatsAppUrl(
        buildBookingWhatsAppMessage(confirmedRecord, user.isGuest ? undefined : user.name)
      )
    : selectedService && selectedProfessional && draft.dateISO && draft.timeSlot
    ? buildWhatsAppUrl(
        buildBookingWhatsAppMessage(
          {
            serviceName: selectedService.name,
            professionalName: selectedProfessional.name,
            dateISO: draft.dateISO,
            timeSlot: draft.timeSlot,
            notes: draft.notes,
          },
          user.isGuest ? undefined : user.name
        )
      )
    : buildWhatsAppUrl('Olá, Odontologia Watanabe! Gostaria de agendar uma consulta.');

  return (
    <div className="flex min-h-full flex-col bg-[hsl(var(--background))]">
      <AppHeader
        title={confirmedRecord ? 'Agendamento confirmado' : STEP_TITLES[step]}
        onBack={handleBack}
        rightSlot={
          !confirmedRecord ? (
            <span className="pr-2 text-xs font-semibold text-[hsl(var(--muted-foreground))] tabular-nums">
              {step}/5
            </span>
          ) : undefined
        }
      />

      {/* Slim Step Progress Bar */}
      {!confirmedRecord && (
        <div className="grid grid-cols-5 gap-1.5 px-5 pt-3 pb-1" aria-hidden="true">
          {[1, 2, 3, 4, 5].map((idx) => (
            <span
              key={idx}
              className={`h-1 rounded-full transition-colors duration-300 ${
                idx <= step ? 'bg-[hsl(var(--accent))]' : 'bg-[hsl(var(--border))]'
              }`}
            />
          ))}
        </div>
      )}

      <div className="relative flex-1 overflow-x-hidden px-5 pt-4 pb-8">
        <AnimatePresence mode="wait" initial={false}>
          <motion.div
            key={confirmedRecord ? 'confirmed' : `step-${step}`}
            initial={{ opacity: 0, x: slideDirection * 32 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: slideDirection * -32 }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="space-y-4"
          >
            {/* STEP 1: Service */}
            {step === 1 && !confirmedRecord && (
              <>
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  Selecione o tratamento ou avaliação desejada.
                </p>
                <div className="space-y-3">
                  {DENTAL_SERVICES.map((service) => {
                    const isSelected = draft.serviceId === service.id;
                    return (
                      <button
                        key={service.id}
                        type="button"
                        onClick={() => handleSelectService(service.id)}
                        className={`flex w-full items-center gap-3.5 rounded-[22px] border p-3.5 text-left transition-all active:scale-[0.99] ${
                          isSelected
                            ? 'border-[hsl(var(--accent))] bg-[hsl(var(--accent-soft))]/55 app-shadow-card'
                            : 'border-transparent bg-[hsl(var(--surface))] app-shadow-card hover:border-[hsl(var(--border))]'
                        }`}
                      >
                        {service.image ? (
                          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-2xl">
                            <ClinicImage
                              src={service.image}
                              alt={service.imageAlt || service.name}
                              className="h-full w-full object-cover"
                              fallbackLabel={service.name}
                            />
                          </div>
                        ) : (
                          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-2xl bg-[hsl(var(--accent-soft))] text-[hsl(var(--accent-strong))]">
                            <ServiceIcon iconKey={service.iconKey} className="h-6 w-6" />
                          </span>
                        )}
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <h3 className="truncate font-display text-[15px] font-bold text-[hsl(var(--foreground))]">
                            {service.name}
                          </h3>
                          <p className="line-clamp-2 text-xs text-[hsl(var(--muted-foreground))]">
                            {service.shortDesc}
                          </p>
                          <p className="pt-0.5 text-xs font-medium text-[hsl(var(--accent-strong))] tabular-nums">
                            {service.durationMinutes} min estimados
                          </p>
                        </div>
                        <span
                          className={`flex h-7 w-7 shrink-0 items-center justify-center rounded-full ${
                            isSelected
                              ? 'bg-[hsl(var(--accent))] text-white'
                              : 'bg-[hsl(var(--surface-muted))] text-[hsl(var(--muted-foreground))]'
                          }`}
                        >
                          {isSelected ? (
                            <Check className="h-4 w-4" strokeWidth={2.5} />
                          ) : (
                            <ChevronRight className="h-4 w-4" />
                          )}
                        </span>
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* STEP 2: Professional */}
            {step === 2 && !confirmedRecord && (
              <>
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  Profissionais disponíveis para{' '}
                  <strong className="text-[hsl(var(--foreground))]">
                    {selectedService?.name}
                  </strong>
                  .
                </p>
                <div className="space-y-3">
                  {availablePros.map((pro) => {
                    const isSelected = draft.professionalId === pro.id;
                    return (
                      <button
                        key={pro.id}
                        type="button"
                        onClick={() => handleSelectProfessional(pro.id)}
                        className={`flex w-full items-center gap-3.5 rounded-[22px] border p-4 text-left transition-all active:scale-[0.99] ${
                          isSelected
                            ? 'border-[hsl(var(--accent))] bg-[hsl(var(--accent-soft))]/55 app-shadow-card'
                            : 'border-transparent bg-[hsl(var(--surface))] app-shadow-card'
                        }`}
                      >
                        {pro.image ? (
                          <div className="h-16 w-16 shrink-0 overflow-hidden rounded-full">
                            <ClinicImage
                              src={pro.image}
                              alt={pro.imageAlt || pro.name}
                              className="h-full w-full object-cover object-top"
                              fallbackLabel={pro.name}
                            />
                          </div>
                        ) : (
                          <span className="flex h-16 w-16 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--accent-soft))] text-[hsl(var(--accent-strong))]">
                            <UserCheck className="h-6 w-6" />
                          </span>
                        )}
                        <div className="min-w-0 flex-1 space-y-0.5">
                          <h3 className="font-display text-[15px] font-bold text-[hsl(var(--foreground))]">
                            {pro.name}
                          </h3>
                          <p className="text-xs font-medium text-[hsl(var(--muted-foreground))]">
                            {pro.role}
                          </p>
                          <p className="text-xs text-[hsl(var(--accent-strong))]">
                            {pro.credentials}
                          </p>
                        </div>
                        <ChevronRight className="h-5 w-5 shrink-0 text-[hsl(var(--muted-foreground))]" />
                      </button>
                    );
                  })}
                </div>
              </>
            )}

            {/* STEP 3: Calendar Date */}
            {step === 3 && !confirmedRecord && (
              <>
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  Escolha a melhor data para sua consulta. Domingos não possuem atendimento.
                </p>

                <div className="rounded-[24px] bg-[hsl(var(--surface))] p-4 app-shadow-card">
                  <div className="mb-4 flex items-center justify-between">
                    <button
                      type="button"
                      onClick={handlePrevMonth}
                      disabled={!canGoPrevMonth}
                      aria-label="Mês anterior"
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-[hsl(var(--surface-muted))] text-[hsl(var(--foreground))] disabled:opacity-35"
                    >
                      <ChevronLeft className="h-5 w-5" />
                    </button>
                    <h3 className="font-display text-base font-bold text-[hsl(var(--foreground))]">
                      {formatMonthTitlePt(calendarYear, calendarMonth)}
                    </h3>
                    <button
                      type="button"
                      onClick={handleNextMonth}
                      aria-label="Próximo mês"
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-[hsl(var(--surface-muted))] text-[hsl(var(--foreground))]"
                    >
                      <ChevronRight className="h-5 w-5" />
                    </button>
                  </div>

                  <div className="mb-2 grid grid-cols-7 text-center text-xs font-semibold text-[hsl(var(--muted-foreground))]">
                    {WEEKDAYS.map((day, i) => (
                      <span key={`${day}-${i}`} className="py-1">
                        {day}
                      </span>
                    ))}
                  </div>

                  <div className="grid grid-cols-7 gap-1">
                    {calendarDays.map((day) => {
                      const isSelected = draft.dateISO === day.dateISO;
                      return (
                        <button
                          key={day.dateISO}
                          type="button"
                          disabled={!day.isAvailable}
                          onClick={() => onUpdateDraft({ dateISO: day.dateISO, timeSlot: null })}
                          aria-label={formatDateLongPt(day.dateISO)}
                          aria-pressed={isSelected}
                          className={`flex min-h-[44px] items-center justify-center rounded-2xl text-sm font-semibold tabular-nums transition-all ${
                            !day.inCurrentMonth
                              ? 'text-transparent'
                              : isSelected
                              ? 'bg-[hsl(var(--accent))] text-white app-shadow-float'
                              : day.isAvailable
                              ? day.isToday
                                ? 'bg-[hsl(var(--accent-soft))] text-[hsl(var(--accent-strong))]'
                                : 'text-[hsl(var(--foreground))] hover:bg-[hsl(var(--surface-muted))]'
                              : 'cursor-not-allowed text-[hsl(var(--muted-foreground))]/35 line-through'
                          }`}
                        >
                          {day.inCurrentMonth ? day.dayNumber : ''}
                        </button>
                      );
                    })}
                  </div>
                </div>

                {draft.dateISO && (
                  <p className="rounded-2xl bg-[hsl(var(--accent-soft))] px-4 py-3 text-center text-xs font-semibold text-[hsl(var(--accent-strong))] capitalize">
                    {formatDateLongPt(draft.dateISO)}
                  </p>
                )}

                <button
                  type="button"
                  disabled={!isDraftCompleteForStep(draft, 3)}
                  onClick={() => onChangeStep(4, 1)}
                  className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-[hsl(var(--accent))] px-5 py-3 text-sm font-bold text-[hsl(var(--accent-foreground))] app-shadow-float transition-all disabled:opacity-40"
                >
                  Continuar para horários
                </button>
              </>
            )}

            {/* STEP 4: Time Slot */}
            {step === 4 && !confirmedRecord && (
              <>
                <div className="space-y-0.5">
                  <p className="text-sm font-semibold capitalize text-[hsl(var(--foreground))]">
                    {draft.dateISO ? formatDateLongPt(draft.dateISO) : ''}
                  </p>
                  <p className="text-xs text-[hsl(var(--muted-foreground))]">
                    Horários sujeitos à confirmação final pela recepção no WhatsApp.
                  </p>
                </div>

                <div className="grid grid-cols-3 gap-2.5">
                  {timeSlots.map(({ slot, available }) => {
                    const isSelected = draft.timeSlot === slot;
                    return (
                      <button
                        key={slot}
                        type="button"
                        disabled={!available}
                        onClick={() => onUpdateDraft({ timeSlot: slot })}
                        aria-pressed={isSelected}
                        className={`flex min-h-[52px] items-center justify-center rounded-2xl border text-sm font-bold tabular-nums transition-all ${
                          isSelected
                            ? 'border-[hsl(var(--accent))] bg-[hsl(var(--accent))] text-white app-shadow-float'
                            : available
                            ? 'border-[hsl(var(--border))] bg-[hsl(var(--surface))] text-[hsl(var(--foreground))] hover:border-[hsl(var(--accent))]'
                            : 'cursor-not-allowed border-transparent bg-[hsl(var(--surface-muted))] text-[hsl(var(--muted-foreground))]/45 line-through'
                        }`}
                      >
                        {slot}
                      </button>
                    );
                  })}
                </div>

                <div className="pt-2">
                  <label
                    htmlFor="booking-notes"
                    className="mb-1.5 block text-xs font-semibold text-[hsl(var(--foreground))]"
                  >
                    Observações (opcional)
                  </label>
                  <textarea
                    id="booking-notes"
                    rows={3}
                    value={draft.notes}
                    onChange={(e) => onUpdateDraft({ notes: e.target.value })}
                    placeholder="Ex.: preferência por retorno à tarde, sensibilidade nos dentes..."
                    className="w-full rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] p-3.5 text-sm text-[hsl(var(--foreground))] outline-none transition-colors placeholder:text-[hsl(var(--muted-foreground))]/70 focus:border-[hsl(var(--accent))]"
                  />
                </div>

                <button
                  type="button"
                  disabled={!isDraftCompleteForStep(draft, 4)}
                  onClick={() => onChangeStep(5, 1)}
                  className="flex min-h-[52px] w-full items-center justify-center rounded-2xl bg-[hsl(var(--accent))] px-5 py-3 text-sm font-bold text-[hsl(var(--accent-foreground))] app-shadow-float transition-all disabled:opacity-40"
                >
                  Revisar agendamento
                </button>
              </>
            )}

            {/* STEP 5: Summary & Confirm */}
            {step === 5 && !confirmedRecord && (
              <>
                <p className="text-sm text-[hsl(var(--muted-foreground))]">
                  Confira os detalhes da sua pré-reserva antes de confirmar.
                </p>

                <div className="space-y-4 rounded-[26px] bg-[hsl(var(--surface))] p-5 app-shadow-card">
                  <div className="flex items-start gap-3">
                    <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--accent-soft))] text-[hsl(var(--accent-strong))]">
                      {selectedService && (
                        <ServiceIcon iconKey={selectedService.iconKey} className="h-5 w-5" />
                      )}
                    </span>
                    <div>
                      <p className="text-xs text-[hsl(var(--muted-foreground))]">Serviço</p>
                      <p className="font-display text-base font-bold text-[hsl(var(--foreground))]">
                        {selectedService?.name}
                      </p>
                    </div>
                  </div>

                  <div className="space-y-3 border-t border-[hsl(var(--border))] pt-4 text-sm">
                    <div className="flex items-center gap-3">
                      <UserCheck className="h-4 w-4 shrink-0 text-[hsl(var(--accent-strong))]" />
                      <span className="text-[hsl(var(--foreground))]">
                        {selectedProfessional?.name}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Calendar className="h-4 w-4 shrink-0 text-[hsl(var(--accent-strong))]" />
                      <span className="capitalize text-[hsl(var(--foreground))] tabular-nums">
                        {draft.dateISO ? formatDateShortPt(draft.dateISO) : ''}
                      </span>
                    </div>
                    <div className="flex items-center gap-3">
                      <Clock className="h-4 w-4 shrink-0 text-[hsl(var(--accent-strong))]" />
                      <span className="font-semibold text-[hsl(var(--foreground))] tabular-nums">
                        {draft.timeSlot} · {selectedService?.durationMinutes} min
                      </span>
                    </div>
                    <div className="flex items-start gap-3">
                      <MapPin className="mt-0.5 h-4 w-4 shrink-0 text-[hsl(var(--accent-strong))]" />
                      <span className="text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
                        {CLINIC_INFO.address}
                      </span>
                    </div>
                  </div>

                  {draft.notes.trim().length > 0 && (
                    <div className="border-t border-[hsl(var(--border))] pt-3">
                      <p className="text-xs font-medium text-[hsl(var(--muted-foreground))]">
                        Observações
                      </p>
                      <p className="mt-1 text-sm text-[hsl(var(--foreground))]">{draft.notes}</p>
                    </div>
                  )}
                </div>

                <button
                  type="button"
                  onClick={handleFinalizeBooking}
                  className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--accent))] px-5 py-3 text-sm font-bold text-[hsl(var(--accent-foreground))] app-shadow-float transition-all hover:bg-[hsl(var(--accent-strong))] active:scale-[0.98]"
                >
                  <Check className="h-4 w-4" strokeWidth={2.5} />
                  <span>Confirmar agendamento</span>
                </button>
              </>
            )}

            {/* Final Confirmed Receipt State */}
            {confirmedRecord && (
              <div className="space-y-5 pt-4 text-center">
                <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[hsl(var(--success-soft))] text-[hsl(var(--success))]">
                  <CheckCircle2 className="h-9 w-9" strokeWidth={1.8} />
                </div>

                <div className="space-y-1.5">
                  <h3 className="font-display text-2xl font-extrabold tracking-[-0.01em] text-[hsl(var(--foreground))]">
                    Pré-reserva registrada
                  </h3>
                  <p className="text-sm leading-relaxed text-[hsl(var(--muted-foreground))]">
                    Sua solicitação está salva neste aparelho. Envie pelo WhatsApp para confirmação imediata da recepção.
                  </p>
                </div>

                <div className="space-y-2.5 rounded-[24px] bg-[hsl(var(--surface))] p-5 text-left text-sm app-shadow-card">
                  <p className="font-display text-base font-bold text-[hsl(var(--foreground))]">
                    {confirmedRecord.serviceName}
                  </p>
                  <p className="text-[hsl(var(--muted-foreground))]">
                    {confirmedRecord.professionalName}
                  </p>
                  <p className="font-semibold text-[hsl(var(--accent-strong))] tabular-nums">
                    {formatDateShortPt(confirmedRecord.dateISO)} às {confirmedRecord.timeSlot}
                  </p>
                </div>

                <div className="space-y-2.5 pt-2">
                  <a
                    href={whatsappConfirmUrl}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--accent))] px-5 py-3 text-sm font-bold text-[hsl(var(--accent-foreground))] app-shadow-float transition-colors hover:bg-[hsl(var(--accent-strong))]"
                  >
                    <MessageCircle className="h-4 w-4" strokeWidth={2.2} />
                    <span>Conversar no WhatsApp</span>
                  </a>
                  <button
                    type="button"
                    onClick={onGoToAppointments}
                    className="flex min-h-[48px] w-full items-center justify-center rounded-2xl bg-[hsl(var(--surface-muted))] px-5 py-3 text-sm font-semibold text-[hsl(var(--foreground))] hover:bg-[hsl(var(--accent-soft))]"
                  >
                    Ver Meus Agendamentos
                  </button>
                </div>
              </div>
            )}
          </motion.div>
        </AnimatePresence>
      </div>
    </div>
  );
}
