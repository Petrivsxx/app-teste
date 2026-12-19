import { useState, type FormEvent } from 'react';
import { motion } from 'framer-motion';
import { ArrowRight, Mail, Lock, Phone, User } from 'lucide-react';
import { toast } from 'sonner';
import { CLINIC_INFO } from '../data/clinicData';
import type { UserProfile } from '../types/clinic';
import { validateAuthForm } from '../utils/booking';
import { createGuestUser } from '../utils/storage';
import { ClinicImage } from './ClinicImage';

interface AuthScreenProps {
  onAuthenticated: (user: UserProfile) => void;
}

export function AuthScreen({ onAuthenticated }: AuthScreenProps) {
  const [mode, setMode] = useState<'login' | 'signup'>('login');
  const [name, setName] = useState('');
  const [email, setEmail] = useState('');
  const [phone, setPhone] = useState('');
  const [password, setPassword] = useState('');
  const [errors, setErrors] = useState<
    Partial<Record<'name' | 'email' | 'phone' | 'password', string>>
  >({});

  const handleModeChange = (nextMode: 'login' | 'signup') => {
    setMode(nextMode);
    setErrors({});
  };

  const handleSubmit = (event: FormEvent) => {
    event.preventDefault();
    const result = validateAuthForm(mode, { name, email, phone, password });
    setErrors(result.errors);
    if (!result.valid) {
      toast.error('Revise os campos destacados para continuar.');
      return;
    }

    const displayName =
      mode === 'signup'
        ? name.trim()
        : email.trim().split('@')[0].replace(/[._-]+/g, ' ').replace(/\b\w/g, (c) => c.toUpperCase());

    const user: UserProfile = {
      id: `user-${Date.now()}`,
      name: displayName,
      email: email.trim().toLowerCase(),
      phone: phone.trim(),
      isGuest: false,
      createdAt: new Date().toISOString(),
    };

    toast.success(
      mode === 'signup' ? 'Conta criada com sucesso.' : 'Bem-vindo de volta.'
    );
    onAuthenticated(user);
  };

  const handleGuest = () => {
    toast.success('Acesso liberado como visitante.');
    onAuthenticated(createGuestUser());
  };

  return (
    <div className="flex min-h-full flex-col bg-[hsl(var(--background))]">
      {/* Visual Hero Header */}
      <div className="relative h-[240px] shrink-0 overflow-hidden">
        <ClinicImage
          src={CLINIC_INFO.heroImage}
          alt={CLINIC_INFO.heroImageAlt}
          className="h-full w-full object-cover"
          fallbackLabel={CLINIC_INFO.name}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-[hsl(215,32%,10%)]/85 via-[hsl(215,28%,12%)]/35 to-transparent" />
        <div className="absolute inset-x-0 bottom-0 px-6 pb-10">
          <p className="font-display text-xs font-semibold tracking-wide text-sky-200">
            {CLINIC_INFO.croLabel} · Londrina
          </p>
          <h1 className="mt-1 font-display text-[26px] font-extrabold leading-[1.12] tracking-tight text-white [text-wrap:balance]">
            {CLINIC_INFO.name}
          </h1>
          <p className="mt-1.5 text-sm leading-snug text-slate-100/90">
            {CLINIC_INFO.slogan}
          </p>
        </div>
      </div>

      {/* Form Sheet */}
      <motion.main
        initial={{ opacity: 0, y: 12 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
        className="-mt-4 flex flex-1 flex-col rounded-t-[28px] bg-[hsl(var(--background))] px-6 pt-6 pb-8"
      >
        {/* Mode Switcher */}
        <div
          role="tablist"
          aria-label="Acesso à conta"
          className="grid grid-cols-2 rounded-2xl bg-[hsl(var(--surface-muted))] p-1"
        >
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'login'}
            onClick={() => handleModeChange('login')}
            className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all ${
              mode === 'login'
                ? 'bg-[hsl(var(--surface))] text-[hsl(var(--foreground))] app-shadow-card'
                : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
            }`}
          >
            Entrar
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={mode === 'signup'}
            onClick={() => handleModeChange('signup')}
            className={`min-h-[44px] rounded-xl text-sm font-semibold transition-all ${
              mode === 'signup'
                ? 'bg-[hsl(var(--surface))] text-[hsl(var(--foreground))] app-shadow-card'
                : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
            }`}
          >
            Criar conta
          </button>
        </div>

        <form onSubmit={handleSubmit} noValidate className="mt-5 space-y-4">
          {mode === 'signup' && (
            <>
              <div>
                <label
                  htmlFor="auth-name"
                  className="mb-1.5 block text-xs font-semibold text-[hsl(var(--foreground))]"
                >
                  Nome completo
                </label>
                <div className="relative">
                  <User className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
                  <input
                    id="auth-name"
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Ex.: Ana Paula Oliveira"
                    autoComplete="name"
                    className={`min-h-[48px] w-full rounded-2xl border bg-[hsl(var(--surface))] pl-10 pr-4 text-sm text-[hsl(var(--foreground))] outline-none transition-colors placeholder:text-[hsl(var(--muted-foreground))]/70 focus:border-[hsl(var(--accent))] ${
                      errors.name ? 'border-[hsl(var(--danger))]' : 'border-[hsl(var(--border))]'
                    }`}
                  />
                </div>
                {errors.name && (
                  <p className="mt-1 text-xs font-medium text-[hsl(var(--danger))]">{errors.name}</p>
                )}
              </div>

              <div>
                <label
                  htmlFor="auth-phone"
                  className="mb-1.5 block text-xs font-semibold text-[hsl(var(--foreground))]"
                >
                  WhatsApp com DDD
                </label>
                <div className="relative">
                  <Phone className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
                  <input
                    id="auth-phone"
                    type="tel"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="(43) 99999-0000"
                    autoComplete="tel"
                    className={`min-h-[48px] w-full rounded-2xl border bg-[hsl(var(--surface))] pl-10 pr-4 text-sm text-[hsl(var(--foreground))] outline-none transition-colors placeholder:text-[hsl(var(--muted-foreground))]/70 focus:border-[hsl(var(--accent))] ${
                      errors.phone ? 'border-[hsl(var(--danger))]' : 'border-[hsl(var(--border))]'
                    }`}
                  />
                </div>
                {errors.phone && (
                  <p className="mt-1 text-xs font-medium text-[hsl(var(--danger))]">{errors.phone}</p>
                )}
              </div>
            </>
          )}

          <div>
            <label
              htmlFor="auth-email"
              className="mb-1.5 block text-xs font-semibold text-[hsl(var(--foreground))]"
            >
              E-mail
            </label>
            <div className="relative">
              <Mail className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
              <input
                id="auth-email"
                type="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="voce@exemplo.com.br"
                autoComplete="email"
                className={`min-h-[48px] w-full rounded-2xl border bg-[hsl(var(--surface))] pl-10 pr-4 text-sm text-[hsl(var(--foreground))] outline-none transition-colors placeholder:text-[hsl(var(--muted-foreground))]/70 focus:border-[hsl(var(--accent))] ${
                  errors.email ? 'border-[hsl(var(--danger))]' : 'border-[hsl(var(--border))]'
                }`}
              />
            </div>
            {errors.email && (
              <p className="mt-1 text-xs font-medium text-[hsl(var(--danger))]">{errors.email}</p>
            )}
          </div>

          <div>
            <label
              htmlFor="auth-password"
              className="mb-1.5 block text-xs font-semibold text-[hsl(var(--foreground))]"
            >
              Senha
            </label>
            <div className="relative">
              <Lock className="pointer-events-none absolute left-3.5 top-1/2 h-4 w-4 -translate-y-1/2 text-[hsl(var(--muted-foreground))]" />
              <input
                id="auth-password"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                placeholder="Mínimo de 6 caracteres"
                autoComplete={mode === 'login' ? 'current-password' : 'new-password'}
                className={`min-h-[48px] w-full rounded-2xl border bg-[hsl(var(--surface))] pl-10 pr-4 text-sm text-[hsl(var(--foreground))] outline-none transition-colors placeholder:text-[hsl(var(--muted-foreground))]/70 focus:border-[hsl(var(--accent))] ${
                  errors.password ? 'border-[hsl(var(--danger))]' : 'border-[hsl(var(--border))]'
                }`}
              />
            </div>
            {errors.password && (
              <p className="mt-1 text-xs font-medium text-[hsl(var(--danger))]">{errors.password}</p>
            )}
          </div>

          <button
            type="submit"
            className="mt-2 flex min-h-[52px] w-full items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--accent))] px-5 py-3 text-sm font-bold text-[hsl(var(--accent-foreground))] app-shadow-float transition-all hover:bg-[hsl(var(--accent-strong))] active:scale-[0.98]"
          >
            <span>{mode === 'login' ? 'Entrar' : 'Criar conta'}</span>
            <ArrowRight className="h-4 w-4" strokeWidth={2.2} />
          </button>
        </form>

        <div className="my-5 flex items-center gap-3">
          <div className="h-px flex-1 bg-[hsl(var(--border))]" />
          <span className="text-xs font-medium text-[hsl(var(--muted-foreground))]">ou</span>
          <div className="h-px flex-1 bg-[hsl(var(--border))]" />
        </div>

        <button
          type="button"
          onClick={handleGuest}
          className="flex min-h-[50px] w-full items-center justify-center rounded-2xl border border-[hsl(var(--border))] bg-[hsl(var(--surface))] px-5 py-3 text-sm font-semibold text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--accent-soft))] active:scale-[0.98]"
        >
          Entrar como visitante
        </button>

        <p className="mt-auto pt-8 text-center text-xs leading-relaxed text-[hsl(var(--muted-foreground))]">
          {CLINIC_INFO.address}
        </p>
      </motion.main>
    </div>
  );
}
