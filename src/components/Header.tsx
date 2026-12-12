import { Activity, BarChart3, Moon, ShieldAlert, Sun } from 'lucide-react';
import type { DashboardTab } from '../types/analytics';

interface HeaderProps {
  activeTab: DashboardTab;
  onTabChange: (tab: DashboardTab) => void;
  isDark: boolean;
  onToggleTheme: () => void;
  openAlertsCount: number;
}

const TABS: { id: DashboardTab; label: string; icon: typeof BarChart3 }[] = [
  { id: 'overview', label: 'Resumen Ejecutivo', icon: BarChart3 },
  { id: 'channels', label: 'Canales y SLA', icon: Activity },
  { id: 'alerts', label: 'Alertas y Riesgo', icon: ShieldAlert },
];

export function Header({
  activeTab,
  onTabChange,
  isDark,
  onToggleTheme,
  openAlertsCount,
}: HeaderProps) {
  return (
    <header className="sticky top-0 z-30 border-b border-slate-200/80 bg-white/90 backdrop-blur dark:border-slate-800 dark:bg-slate-950/90">
      <div className="mx-auto flex max-w-7xl flex-col gap-4 px-4 py-4 sm:px-6 lg:flex-row lg:items-center lg:justify-between lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-3">
            <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-gradient-to-br from-cyan-500 to-emerald-500 font-bold text-slate-950 shadow-sm">
              BC
            </div>
            <div>
              <div className="flex items-center gap-2">
                <h1 className="text-lg font-bold tracking-tight text-slate-900 dark:text-white">
                  Banco Caribe Digital
                </h1>
                <span className="rounded-full border border-cyan-500/30 bg-cyan-500/10 px-2 py-0.5 text-[11px] font-medium text-cyan-700 dark:text-cyan-300">
                  Datos Sintéticos
                </span>
              </div>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Analítica de KPIs Financieros, Canales y Riesgo Operativo
              </p>
            </div>
          </div>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="inline-flex items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 lg:hidden"
          >
            {isDark ? <Sun className="h-4 w-4 text-amber-400" /> : <Moon className="h-4 w-4 text-slate-600" />}
          </button>
        </div>

        <div className="flex items-center justify-between gap-3">
          <nav aria-label="Vistas del dashboard" className="flex flex-wrap gap-1.5">
            {TABS.map((tab) => {
              const Icon = tab.icon;
              const isActive = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  type="button"
                  role="tab"
                  aria-selected={isActive}
                  onClick={() => onTabChange(tab.id)}
                  className={`inline-flex items-center gap-2 rounded-lg px-3.5 py-2 text-sm font-medium transition ${
                    isActive
                      ? 'bg-cyan-500/15 text-cyan-700 ring-1 ring-cyan-500/40 dark:bg-cyan-500/20 dark:text-cyan-300'
                      : 'text-slate-600 hover:bg-slate-100 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-slate-900 dark:hover:text-slate-100'
                  }`}
                >
                  <Icon className="h-4 w-4" />
                  <span>{tab.label}</span>
                  {tab.id === 'alerts' && openAlertsCount > 0 && (
                    <span className="ml-0.5 rounded-full bg-rose-500/20 px-1.5 py-0.5 text-[11px] font-semibold text-rose-600 dark:text-rose-300">
                      {openAlertsCount}
                    </span>
                  )}
                </button>
              );
            })}
          </nav>

          <button
            type="button"
            onClick={onToggleTheme}
            aria-label={isDark ? 'Cambiar a modo claro' : 'Cambiar a modo oscuro'}
            className="hidden items-center gap-1.5 rounded-lg border border-slate-200 bg-slate-100 px-3 py-2 text-xs font-medium text-slate-700 transition hover:bg-slate-200 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-300 dark:hover:bg-slate-800 lg:inline-flex"
          >
            {isDark ? (
              <>
                <Sun className="h-4 w-4 text-amber-400" />
                <span>Claro</span>
              </>
            ) : (
              <>
                <Moon className="h-4 w-4 text-slate-600" />
                <span>Oscuro</span>
              </>
            )}
          </button>
        </div>
      </div>
    </header>
  );
}
