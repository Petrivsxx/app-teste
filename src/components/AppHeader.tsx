import { ArrowLeft } from 'lucide-react';
import type { ReactNode } from 'react';

interface AppHeaderProps {
  title: string;
  onBack?: () => void;
  backLabel?: string;
  rightSlot?: ReactNode;
}

export function AppHeader({
  title,
  onBack,
  backLabel = 'Voltar',
  rightSlot,
}: AppHeaderProps) {
  return (
    <header className="sticky top-0 z-30 flex h-14 shrink-0 items-center justify-between gap-2 border-b border-[hsl(var(--border))] bg-[hsl(var(--background))]/92 px-3 backdrop-blur-md">
      <div className="flex min-w-0 items-center gap-1">
        {onBack && (
          <button
            type="button"
            onClick={onBack}
            aria-label={backLabel}
            className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full text-[hsl(var(--foreground))] transition-colors hover:bg-[hsl(var(--surface-muted))] active:scale-95"
          >
            <ArrowLeft className="h-5 w-5" strokeWidth={2} />
          </button>
        )}
        <h2 className="truncate pl-1 font-display text-[17px] font-bold tracking-tight text-[hsl(var(--foreground))]">
          {title}
        </h2>
      </div>
      {rightSlot && <div className="flex shrink-0 items-center">{rightSlot}</div>}
    </header>
  );
}
