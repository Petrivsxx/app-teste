import { useState } from 'react';
import { Download, Share, X } from 'lucide-react';
import { toast } from 'sonner';
import { usePWAInstall } from '../hooks/usePWAInstall';

interface PWAInstallButtonProps {
  variant?: 'row' | 'button';
}

export function PWAInstallButton({ variant = 'button' }: PWAInstallButtonProps) {
  const { isInstallable, isInstalled, isIOS, install } = usePWAInstall();
  const [showIOSGuide, setShowIOSGuide] = useState(false);

  if (isInstalled) {
    return null;
  }

  const handleInstall = async () => {
    if (isInstallable) {
      const accepted = await install();
      if (accepted) {
        toast.success('Aplicativo instalado na tela inicial.');
      }
      return;
    }
    setShowIOSGuide(true);
  };

  return (
    <>
      {variant === 'row' ? (
        <button
          type="button"
          onClick={handleInstall}
          className="flex min-h-[52px] w-full items-center justify-between gap-3 rounded-2xl bg-[hsl(var(--accent-soft))] px-4 py-3 text-left transition-transform active:scale-[0.99]"
        >
          <div className="flex items-center gap-3">
            <span className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl bg-[hsl(var(--accent))] text-[hsl(var(--accent-foreground))]">
              <Download className="h-5 w-5" strokeWidth={1.8} />
            </span>
            <div>
              <p className="font-display text-sm font-semibold text-[hsl(var(--foreground))]">
                Instalar aplicativo
              </p>
              <p className="text-xs text-[hsl(var(--muted-foreground))]">
                {isIOS ? 'Adicionar à Tela de Início (iOS)' : 'Acesso rápido como app nativo'}
              </p>
            </div>
          </div>
          <span className="shrink-0 whitespace-nowrap text-xs font-semibold text-[hsl(var(--accent-strong))]">
            Instalar
          </span>
        </button>
      ) : (
        <button
          type="button"
          onClick={handleInstall}
          className="flex min-h-[48px] w-full items-center justify-center gap-2 rounded-2xl bg-[hsl(var(--surface-muted))] px-5 py-3 text-sm font-semibold text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--accent-soft))]"
        >
          <Download className="h-4 w-4 text-[hsl(var(--accent-strong))]" strokeWidth={2} />
          <span className="whitespace-nowrap">Instalar app no celular</span>
        </button>
      )}

      {showIOSGuide && (
        <div
          className="fixed inset-0 z-50 flex items-end justify-center bg-slate-900/45 p-4 backdrop-blur-xs sm:items-center"
          role="dialog"
          aria-modal="true"
          aria-labelledby="pwa-guide-title"
        >
          <div className="w-full max-w-[440px] rounded-3xl bg-[hsl(var(--surface))] p-6 app-shadow-float">
            <div className="flex items-start justify-between gap-4">
              <div>
                <h3
                  id="pwa-guide-title"
                  className="font-display text-lg font-bold text-[hsl(var(--foreground))]"
                >
                  Adicionar à tela inicial
                </h3>
                <p className="mt-1 text-sm text-[hsl(var(--muted-foreground))]">
                  Tenha a Odontologia Watanabe sempre à mão.
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowIOSGuide(false)}
                aria-label="Fechar instruções de instalação"
                className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--surface-muted))] text-[hsl(var(--foreground))]"
              >
                <X className="h-5 w-5" />
              </button>
            </div>

            <ol className="mt-5 space-y-3 text-sm text-[hsl(var(--foreground))]">
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--accent-soft))] text-xs font-bold text-[hsl(var(--accent-strong))]">
                  1
                </span>
                <span>
                  {isIOS ? (
                    <>
                      Toque no botão <Share className="inline h-4 w-4 align-text-bottom text-[hsl(var(--accent-strong))]" /> <strong>Compartilhar</strong> na barra do Safari.
                    </>
                  ) : (
                    <>Abra o menu do navegador no canto superior direito.</>
                  )}
                </span>
              </li>
              <li className="flex items-start gap-3">
                <span className="flex h-6 w-6 shrink-0 items-center justify-center rounded-full bg-[hsl(var(--accent-soft))] text-xs font-bold text-[hsl(var(--accent-strong))]">
                  2
                </span>
                <span>
                  Selecione <strong>Adicionar à Tela de Início</strong> (ou <strong>Instalar app</strong>).
                </span>
              </li>
            </ol>

            <button
              type="button"
              onClick={() => setShowIOSGuide(false)}
              className="mt-6 flex min-h-[48px] w-full items-center justify-center rounded-2xl bg-[hsl(var(--accent))] px-5 py-3 text-sm font-semibold text-[hsl(var(--accent-foreground))] transition-opacity hover:opacity-95"
            >
              Entendi
            </button>
          </div>
        </div>
      )}
    </>
  );
}
