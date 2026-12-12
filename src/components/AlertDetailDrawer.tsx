import { X, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import type { RiskAlert } from '../types/analytics';

interface AlertDetailDrawerProps {
  alert: RiskAlert | null;
  onClose: () => void;
}

export function AlertDetailDrawer({ alert, onClose }: AlertDetailDrawerProps) {
  if (!alert) {
    return null;
  }

  const severityStyles =
    alert.severity === 'Alta'
      ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300 border-rose-500/30'
      : alert.severity === 'Media'
        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300 border-amber-500/30'
        : 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300 border-cyan-500/30';

  return (
    <div
      role="dialog"
      aria-modal="true"
      aria-labelledby="drawer-title"
      className="fixed inset-0 z-50 flex justify-end bg-slate-950/60 backdrop-blur-xs"
      onClick={onClose}
    >
      <aside
        className="flex h-full w-full max-w-md flex-col justify-between border-l border-slate-200 bg-white p-6 shadow-2xl dark:border-slate-800 dark:bg-slate-900"
        onClick={(e) => e.stopPropagation()}
      >
        <div className="space-y-5 overflow-y-auto">
          <div className="flex items-start justify-between gap-3">
            <div>
              <span className="font-mono text-xs font-semibold text-cyan-600 dark:text-cyan-400">
                {alert.id}
              </span>
              <h3
                id="drawer-title"
                className="mt-1 text-lg font-bold text-slate-900 dark:text-white"
              >
                {alert.title}
              </h3>
            </div>
            <button
              type="button"
              onClick={onClose}
              aria-label="Cerrar panel de detalle"
              className="rounded-lg p-1.5 text-slate-500 transition hover:bg-slate-100 hover:text-slate-900 dark:hover:bg-slate-800 dark:hover:text-white"
            >
              <X className="h-5 w-5" />
            </button>
          </div>

          <div className="flex flex-wrap gap-2">
            <span className={`rounded-full border px-2.5 py-0.5 text-xs font-semibold ${severityStyles}`}>
              Severidad {alert.severity}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              Canal: {alert.channel}
            </span>
            <span className="rounded-full bg-slate-100 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">
              {alert.status}
            </span>
          </div>

          <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/60">
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                {alert.metricLabel}
              </p>
              <p className="mt-1 text-lg font-bold text-slate-900 dark:text-white">
                {alert.observedValue}
              </p>
            </div>
            <div>
              <p className="text-[11px] font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Umbral Objetivo
              </p>
              <p className="mt-1 text-lg font-semibold text-emerald-600 dark:text-emerald-400">
                {alert.thresholdValue}
              </p>
            </div>
          </div>

          <div>
            <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
              <AlertTriangle className="h-3.5 w-3.5 text-amber-500" />
              Diagnóstico Técnico
            </h4>
            <p className="mt-2 text-sm leading-relaxed text-slate-700 dark:text-slate-300">
              {alert.summary}
            </p>
          </div>

          <div className="rounded-xl border border-emerald-500/25 bg-emerald-500/10 p-4">
            <h4 className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-emerald-700 dark:text-emerald-300">
              <CheckCircle2 className="h-3.5 w-3.5" />
              Acción Recomendada
            </h4>
            <p className="mt-1.5 text-sm leading-relaxed text-slate-800 dark:text-slate-200">
              {alert.recommendation}
            </p>
          </div>

          <p className="flex items-center gap-1.5 text-xs text-slate-500 dark:text-slate-400">
            <Clock className="h-3.5 w-3.5" />
            Detectada el {alert.detectedAt}
          </p>
        </div>

        <div className="mt-6 border-t border-slate-200 pt-4 dark:border-slate-800">
          <button
            type="button"
            onClick={onClose}
            className="w-full rounded-xl bg-cyan-600 px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-cyan-500 dark:bg-cyan-500 dark:text-slate-950 dark:hover:bg-cyan-400"
          >
            Entendido
          </button>
        </div>
      </aside>
    </div>
  );
}
