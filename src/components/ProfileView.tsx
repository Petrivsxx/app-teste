import {
  Copy,
  Instagram,
  LogOut,
  MapPin,
  MessageCircle,
  Phone,
  ShieldCheck,
  User,
} from 'lucide-react';
import { toast } from 'sonner';
import { CLINIC_INFO } from '../data/clinicData';
import type { UserProfile } from '../types/clinic';
import { buildWhatsAppUrl } from '../utils/booking';
import { AppHeader } from './AppHeader';
import { PWAInstallButton } from './PWAInstallButton';

interface ProfileViewProps {
  user: UserProfile;
  upcomingCount: number;
  pastCount: number;
  onBack: () => void;
  onSignOut: () => void;
}

export function ProfileView({
  user,
  upcomingCount,
  pastCount,
  onBack,
  onSignOut,
}: ProfileViewProps) {
  const whatsappUrl = buildWhatsAppUrl(
    'Olá, Odontologia Watanabe! Estou entrando em contato pelo aplicativo.'
  );

  const handleCopyAddress = async () => {
    try {
      await navigator.clipboard.writeText(CLINIC_INFO.address);
      toast.success('Endereço copiado.');
    } catch {
      toast.error('Não foi possível copiar o endereço.');
    }
  };

  return (
    <div className="flex min-h-full flex-col bg-[hsl(var(--background))]">
      <AppHeader title="Perfil" onBack={onBack} />

      <main className="flex-1 space-y-5 px-5 pt-4 pb-8">
        {/* User Summary */}
        <section className="rounded-[26px] bg-[hsl(var(--surface))] p-5 app-shadow-card">
          <div className="flex items-center gap-4">
            <span className="flex h-14 w-14 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--accent-soft))] text-[hsl(var(--accent-strong))]">
              <User className="h-7 w-7" strokeWidth={1.8} />
            </span>
            <div className="min-w-0">
              <h3 className="truncate font-display text-lg font-extrabold text-[hsl(var(--foreground))]">
                {user.name}
              </h3>
              <p className="truncate text-xs text-[hsl(var(--muted-foreground))]">
                {user.isGuest
                  ? 'Navegação como visitante · Dados salvos localmente'
                  : user.email || 'Paciente cadastrado'}
              </p>
              {user.phone && (
                <p className="mt-0.5 text-xs font-medium text-[hsl(var(--accent-strong))] tabular-nums">
                  {user.phone}
                </p>
              )}
            </div>
          </div>

          <div className="mt-5 grid grid-cols-2 gap-3 border-t border-[hsl(var(--border))] pt-4 text-center">
            <div>
              <p className="font-display text-2xl font-extrabold text-[hsl(var(--foreground))] tabular-nums">
                {upcomingCount}
              </p>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">Próximos</p>
            </div>
            <div>
              <p className="font-display text-2xl font-extrabold text-[hsl(var(--foreground))] tabular-nums">
                {pastCount}
              </p>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">Anteriores</p>
            </div>
          </div>
        </section>

        {/* PWA Install Action */}
        <PWAInstallButton variant="row" />

        {/* Clinic Contact Details */}
        <section className="space-y-3 rounded-[26px] bg-[hsl(var(--surface))] p-5 app-shadow-card">
          <div className="flex items-center gap-2 text-[hsl(var(--foreground))]">
            <ShieldCheck className="h-4 w-4 text-[hsl(var(--accent-strong))]" />
            <h4 className="font-display text-sm font-bold">
              {CLINIC_INFO.name} · {CLINIC_INFO.croLabel}
            </h4>
          </div>

          <div className="space-y-3 border-t border-[hsl(var(--border))] pt-3 text-sm">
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
                aria-label="Copiar endereço da clínica"
                className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--surface-muted))] text-[hsl(var(--foreground))]"
              >
                <Copy className="h-4 w-4" />
              </button>
            </div>

            <a
              href={`tel:+${CLINIC_INFO.phoneSanitized}`}
              className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-1 text-[hsl(var(--foreground))] hover:text-[hsl(var(--accent-strong))]"
            >
              <Phone className="h-4 w-4 shrink-0 text-[hsl(var(--accent-strong))]" />
              <span className="tabular-nums">{CLINIC_INFO.phoneDisplay}</span>
            </a>

            <a
              href="https://instagram.com/odontologiawatanabe"
              target="_blank"
              rel="noopener noreferrer"
              className="flex min-h-[44px] items-center gap-2.5 rounded-xl px-1 text-[hsl(var(--foreground))] hover:text-[hsl(var(--accent-strong))]"
            >
              <Instagram className="h-4 w-4 shrink-0 text-[hsl(var(--accent-strong))]" />
              <span>{CLINIC_INFO.instagramHandle}</span>
            </a>
          </div>

          <a
            href={whatsappUrl}
            target="_blank"
            rel="noopener noreferrer"
            className="mt-2 flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--accent))] px-5 py-3 text-sm font-bold text-white app-shadow-float"
          >
            <MessageCircle className="h-4 w-4" strokeWidth={2.2} />
            <span>Conversar no WhatsApp</span>
          </a>
        </section>

        <button
          type="button"
          onClick={onSignOut}
          className="flex min-h-[50px] w-full items-center justify-center gap-2 rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-5 py-3 text-sm font-semibold text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--danger-soft))] hover:text-[hsl(var(--danger))]"
        >
          <LogOut className="h-4 w-4" />
          <span>{user.isGuest ? 'Fazer login ou criar conta' : 'Sair da conta'}</span>
        </button>
      </main>
    </div>
  );
}
