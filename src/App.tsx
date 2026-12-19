import { useEffect, useMemo, useRef, useState } from 'react';
import { AnimatePresence, MotionConfig, motion } from 'framer-motion';
import { WifiOff } from 'lucide-react';
import { Toaster, toast } from 'sonner';
import { AppointmentsView } from './components/AppointmentsView';
import { AuthScreen } from './components/AuthScreen';
import { BookingFlowView } from './components/BookingFlowView';
import { BottomTabs } from './components/BottomTabs';
import { HomeView } from './components/HomeView';
import { ProfileView } from './components/ProfileView';
import { DENTAL_PROFESSIONALS } from './data/clinicData';
import { useOnlineStatus } from './hooks/useOnlineStatus';
import type {
  AppointmentRecord,
  AppTab,
  BookingDraft,
  BookingStep,
  UserProfile,
} from './types/clinic';
import { filterProfessionalsForService, splitAppointments } from './utils/booking';
import {
  createGuestUser,
  loadStoredAppointments,
  loadStoredUser,
  saveStoredAppointments,
  saveStoredUser,
} from './utils/storage';

const TAB_ORDER: AppTab[] = ['inicio', 'agendar', 'agendamentos', 'perfil'];

const EMPTY_DRAFT: BookingDraft = {
  serviceId: null,
  professionalId: null,
  dateISO: null,
  timeSlot: null,
  notes: '',
};

export default function App() {
  const [user, setUser] = useState<UserProfile | null>(() => {
    const existing = loadStoredUser();
    if (existing) return existing;
    if (typeof window !== 'undefined') {
      const params = new URLSearchParams(window.location.search);
      if (params.get('autostart') === '1') {
        const guest = createGuestUser();
        saveStoredUser(guest);
        return guest;
      }
    }
    return null;
  });

  const [appointments, setAppointments] = useState<AppointmentRecord[]>(() =>
    loadStoredAppointments()
  );

  const [activeTab, setActiveTab] = useState<AppTab>('inicio');
  const [tabDirection, setTabDirection] = useState<1 | -1>(1);
  const [bookingStep, setBookingStep] = useState<BookingStep>(1);
  const [bookingSlideDir, setBookingSlideDir] = useState<1 | -1>(1);
  const [draft, setDraft] = useState<BookingDraft>(EMPTY_DRAFT);
  const [bookingSessionKey, setBookingSessionKey] = useState(0);

  const scrollContainerRef = useRef<HTMLDivElement>(null);
  const isOnline = useOnlineStatus();

  useEffect(() => {
    saveStoredAppointments(appointments);
  }, [appointments]);

  const { upcoming, past } = useMemo(
    () => splitAppointments(appointments),
    [appointments]
  );

  const scrollToTop = () => {
    if (scrollContainerRef.current) {
      scrollContainerRef.current.scrollTo({ top: 0, behavior: 'auto' });
    }
  };

  const navigateTab = (nextTab: AppTab) => {
    const currentIdx = TAB_ORDER.indexOf(activeTab);
    const nextIdx = TAB_ORDER.indexOf(nextTab);
    setTabDirection(nextIdx >= currentIdx ? 1 : -1);
    setActiveTab(nextTab);
    scrollToTop();
  };

  const handleAuthenticated = (nextUser: UserProfile) => {
    saveStoredUser(nextUser);
    setUser(nextUser);
    setActiveTab('inicio');
    scrollToTop();
  };

  const handleSignOut = () => {
    saveStoredUser(null);
    setUser(null);
    setActiveTab('inicio');
    setBookingStep(1);
    setDraft(EMPTY_DRAFT);
    toast.success('Sessão encerrada.');
  };

  const handleStartBooking = (serviceId?: string) => {
    setBookingSessionKey((k) => k + 1);
    if (serviceId) {
      const matchingPros = filterProfessionalsForService(DENTAL_PROFESSIONALS, serviceId);
      setDraft({
        serviceId,
        professionalId: matchingPros[0]?.id ?? null,
        dateISO: null,
        timeSlot: null,
        notes: '',
      });
      setBookingStep(2);
      setBookingSlideDir(1);
    } else {
      setDraft(EMPTY_DRAFT);
      setBookingStep(1);
      setBookingSlideDir(1);
    }
    navigateTab('agendar');
  };

  const handleRebook = (serviceId: string, professionalId: string) => {
    setBookingSessionKey((k) => k + 1);
    setDraft({
      serviceId,
      professionalId,
      dateISO: null,
      timeSlot: null,
      notes: '',
    });
    setBookingStep(3);
    setBookingSlideDir(1);
    navigateTab('agendar');
  };

  const handleUpdateDraft = (patch: Partial<BookingDraft>) => {
    setDraft((prev) => ({ ...prev, ...patch }));
  };

  const handleChangeBookingStep = (nextStep: BookingStep, direction: 1 | -1) => {
    setBookingSlideDir(direction);
    setBookingStep(nextStep);
    scrollToTop();
  };

  const handleConfirmAppointment = (record: AppointmentRecord) => {
    setAppointments((prev) => [record, ...prev]);
  };

  const handleCancelAppointment = (id: string) => {
    setAppointments((prev) =>
      prev.map((item) => (item.id === id ? { ...item, status: 'cancelado' } : item))
    );
  };

  return (
    <MotionConfig reducedMotion="user">
      <div className="flex min-h-[100dvh] w-full items-stretch justify-center bg-[hsl(var(--frame-backdrop))] sm:py-0">
        <div className="relative flex h-[100dvh] w-full max-w-[480px] flex-col overflow-hidden bg-[hsl(var(--background))] app-shell-shadow">
          <Toaster
            position="bottom-center"
            offset="78px"
            richColors
            closeButton
            toastOptions={{
              className: 'font-sans text-sm max-w-[440px]',
            }}
          />

          {!isOnline && (
            <div
              role="status"
              className="z-50 flex items-center justify-center gap-2 bg-amber-500 px-4 py-2 text-xs font-semibold text-white"
            >
              <WifiOff className="h-3.5 w-3.5" />
              <span>Sem conexão — exibindo dados salvos no aparelho</span>
            </div>
          )}

          {!user ? (
            <div ref={scrollContainerRef} className="no-scrollbar flex-1 overflow-y-auto">
              <AuthScreen onAuthenticated={handleAuthenticated} />
            </div>
          ) : (
            <>
              <div
                ref={scrollContainerRef}
                className="no-scrollbar relative flex-1 overflow-x-hidden overflow-y-auto"
              >
                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeTab}
                    initial={{ opacity: 0, x: tabDirection * 24 }}
                    animate={{ opacity: 1, x: 0 }}
                    exit={{ opacity: 0, x: tabDirection * -24 }}
                    transition={{ duration: 0.22, ease: [0.16, 1, 0.3, 1] }}
                    className="min-h-full"
                  >
                    {activeTab === 'inicio' && (
                      <HomeView
                        user={user}
                        upcomingCount={upcoming.length}
                        onStartBooking={handleStartBooking}
                        onOpenAppointments={() => navigateTab('agendamentos')}
                      />
                    )}

                    {activeTab === 'agendar' && (
                      <BookingFlowView
                        key={bookingSessionKey}
                        user={user}
                        draft={draft}
                        step={bookingStep}
                        slideDirection={bookingSlideDir}
                        existingAppointments={appointments}
                        onUpdateDraft={handleUpdateDraft}
                        onChangeStep={handleChangeBookingStep}
                        onConfirmAppointment={handleConfirmAppointment}
                        onExitToHome={() => navigateTab('inicio')}
                        onGoToAppointments={() => navigateTab('agendamentos')}
                      />
                    )}

                    {activeTab === 'agendamentos' && (
                      <AppointmentsView
                        user={user}
                        appointments={appointments}
                        onBack={() => navigateTab('inicio')}
                        onCancelAppointment={handleCancelAppointment}
                        onRebook={handleRebook}
                        onStartBooking={() => handleStartBooking()}
                      />
                    )}

                    {activeTab === 'perfil' && (
                      <ProfileView
                        user={user}
                        upcomingCount={upcoming.length}
                        pastCount={past.length}
                        onBack={() => navigateTab('inicio')}
                        onSignOut={handleSignOut}
                      />
                    )}
                  </motion.div>
                </AnimatePresence>
              </div>

              <BottomTabs
                activeTab={activeTab}
                upcomingCount={upcoming.length}
                onSelectTab={(tab) => {
                  if (tab === 'agendar' && activeTab !== 'agendar') {
                    handleStartBooking();
                    return;
                  }
                  navigateTab(tab);
                }}
              />
            </>
          )}
        </div>
      </div>
    </MotionConfig>
  );
}
