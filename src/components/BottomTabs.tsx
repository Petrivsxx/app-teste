import { CalendarClock, CalendarPlus, Home, User } from 'lucide-react';
import type { AppTab } from '../types/clinic';

interface BottomTabsProps {
  activeTab: AppTab;
  upcomingCount: number;
  onSelectTab: (tab: AppTab) => void;
}

const TABS: Array<{ id: AppTab; label: string; Icon: typeof Home }> = [
  { id: 'inicio', label: 'Início', Icon: Home },
  { id: 'agendar', label: 'Agendar', Icon: CalendarPlus },
  { id: 'agendamentos', label: 'Meus Agend.', Icon: CalendarClock },
  { id: 'perfil', label: 'Perfil', Icon: User },
];

export function BottomTabs({ activeTab, upcomingCount, onSelectTab }: BottomTabsProps) {
  return (
    <nav
      aria-label="Navegação principal"
      className="pb-safe z-40 shrink-0 border-t border-[hsl(var(--border))] bg-[hsl(var(--surface))]/96 backdrop-blur-md"
    >
      <div className="grid grid-cols-4 items-stretch px-1.5 pt-1">
        {TABS.map(({ id, label, Icon }) => {
          const isActive = activeTab === id;
          return (
            <button
              key={id}
              type="button"
              role="tab"
              aria-selected={isActive}
              aria-label={id === 'agendamentos' ? 'Meus Agendamentos' : label}
              onClick={() => onSelectTab(id)}
              className={`relative flex min-h-[54px] flex-col items-center justify-center gap-1 rounded-2xl px-1 transition-colors ${
                isActive
                  ? 'text-[hsl(var(--accent-strong))]'
                  : 'text-[hsl(var(--muted-foreground))] hover:text-[hsl(var(--foreground))]'
              }`}
            >
              <span className="relative flex h-6 w-6 items-center justify-center">
                <Icon className="h-[22px] w-[22px]" strokeWidth={isActive ? 2.3 : 1.75} />
                {id === 'agendamentos' && upcomingCount > 0 && (
                  <span className="absolute -right-2.5 -top-1 flex h-4 min-w-[16px] items-center justify-center rounded-full bg-[hsl(var(--accent))] px-1 text-[10px] font-bold leading-none text-[hsl(var(--accent-foreground))] tabular-nums">
                    {upcomingCount}
                  </span>
                )}
              </span>
              <span
                className={`whitespace-nowrap text-[11px] leading-none tracking-tight ${
                  isActive ? 'font-bold' : 'font-medium'
                }`}
              >
                {label}
              </span>
            </button>
          );
        })}
      </div>
    </nav>
  );
}
