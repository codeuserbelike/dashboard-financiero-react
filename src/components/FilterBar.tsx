import { Calendar, Filter } from 'lucide-react';
import { CHANNELS } from '../data/financialData';
import type { ChannelFilter, PeriodFilter } from '../types/analytics';

interface FilterBarProps {
  selectedChannel: ChannelFilter;
  onChannelChange: (channel: ChannelFilter) => void;
  selectedPeriod: PeriodFilter;
  onPeriodChange: (period: PeriodFilter) => void;
}

const PERIODS: PeriodFilter[] = ['Año Completo', 'Q1', 'Q2', 'Q3', 'Q4'];
const CHANNEL_OPTIONS: ChannelFilter[] = ['Todos', ...CHANNELS];

export function FilterBar({
  selectedChannel,
  onChannelChange,
  selectedPeriod,
  onPeriodChange,
}: FilterBarProps) {
  return (
    <section
      aria-label="Filtros globales"
      className="flex flex-col gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 lg:flex-row lg:items-center lg:justify-between"
    >
      <div className="flex flex-wrap items-center gap-2">
        <span className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          <Filter className="h-3.5 w-3.5 text-cyan-500" />
          Canal:
        </span>
        <div className="flex flex-wrap gap-1.5">
          {CHANNEL_OPTIONS.map((channel) => {
            const active = selectedChannel === channel;
            return (
              <button
                key={channel}
                type="button"
                onClick={() => onChannelChange(channel)}
                className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                  active
                    ? 'bg-cyan-600 text-white shadow-sm dark:bg-cyan-500 dark:text-slate-950'
                    : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                }`}
              >
                {channel}
              </button>
            );
          })}
        </div>
      </div>

      <div className="flex items-center gap-2">
        <label
          htmlFor="period-select"
          className="inline-flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400"
        >
          <Calendar className="h-3.5 w-3.5 text-emerald-500" />
          Periodo:
        </label>
        <select
          id="period-select"
          value={selectedPeriod}
          onChange={(e) => onPeriodChange(e.target.value as PeriodFilter)}
          className="rounded-lg border border-slate-200 bg-slate-50 px-3 py-1.5 text-xs font-medium text-slate-800 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
        >
          {PERIODS.map((period) => (
            <option key={period} value={period}>
              {period}
            </option>
          ))}
        </select>
      </div>
    </section>
  );
}
