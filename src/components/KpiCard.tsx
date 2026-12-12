import type { ReactNode } from 'react';
import { ArrowDownRight, ArrowUpRight } from 'lucide-react';

interface KpiCardProps {
  title: string;
  value: string;
  subtitle: string;
  deltaPercent: number;
  /** Cuando es true (ej. PAR30), una disminución es positiva (verde). */
  invertDeltaColor?: boolean;
  icon: ReactNode;
}

export function KpiCard({
  title,
  value,
  subtitle,
  deltaPercent,
  invertDeltaColor = false,
  icon,
}: KpiCardProps) {
  const isPositive = deltaPercent >= 0;
  const isGood = invertDeltaColor ? !isPositive : isPositive;

  const badgeClasses = isGood
    ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
    : 'bg-rose-500/15 text-rose-700 dark:text-rose-300';

  return (
    <article className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm transition hover:border-cyan-500/40 dark:border-slate-800 dark:bg-slate-900/70">
      <div className="flex items-start justify-between gap-2">
        <span className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
          {title}
        </span>
        <div className="rounded-lg bg-slate-100 p-2 text-cyan-600 dark:bg-slate-800 dark:text-cyan-400">
          {icon}
        </div>
      </div>

      <div className="mt-3 flex items-baseline justify-between gap-2">
        <p className="text-2xl font-bold tracking-tight text-slate-900 dark:text-white">
          {value}
        </p>
        <span
          className={`inline-flex items-center gap-0.5 rounded-full px-2 py-0.5 text-xs font-semibold ${badgeClasses}`}
        >
          {isPositive ? (
            <ArrowUpRight className="h-3.5 w-3.5" />
          ) : (
            <ArrowDownRight className="h-3.5 w-3.5" />
          )}
          {isPositive ? '+' : ''}
          {deltaPercent.toFixed(2)}% MoM
        </span>
      </div>

      <p className="mt-2 text-xs text-slate-500 dark:text-slate-400">{subtitle}</p>
    </article>
  );
}
