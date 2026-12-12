import { useMemo, useState } from 'react';
import {
  Bar,
  BarChart,
  CartesianGrid,
  Legend,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import { Search, ChevronRight } from 'lucide-react';
import { CREDIT_PORTFOLIO_BY_PRODUCT } from '../data/financialData';
import type {
  ChannelFilter,
  RiskAlert,
  SeverityFilter,
} from '../types/analytics';
import { filterAlerts } from '../utils/metrics';
import { AlertDetailDrawer } from './AlertDetailDrawer';

interface AlertsRiskTabProps {
  alerts: RiskAlert[];
  selectedChannel: ChannelFilter;
  isDark: boolean;
}

const SEVERITIES: SeverityFilter[] = ['Todas', 'Alta', 'Media', 'Baja'];

export function AlertsRiskTab({
  alerts,
  selectedChannel,
  isDark,
}: AlertsRiskTabProps) {
  const [severity, setSeverity] = useState<SeverityFilter>('Todas');
  const [query, setQuery] = useState('');
  const [selectedAlert, setSelectedAlert] = useState<RiskAlert | null>(null);

  const filteredAlerts = useMemo(
    () =>
      filterAlerts(alerts, {
        severity,
        channel: selectedChannel,
        query,
      }),
    [alerts, severity, selectedChannel, query]
  );

  const axisColor = isDark ? '#94a3b8' : '#475569';
  const gridColor = isDark ? '#1e293b' : '#e2e8f0';
  const tooltipStyle = {
    backgroundColor: isDark ? '#0f172a' : '#ffffff',
    borderColor: isDark ? '#334155' : '#cbd5e1',
    borderRadius: '0.75rem',
    color: isDark ? '#f8fafc' : '#0f172a',
    fontSize: '12px',
  };

  return (
    <div className="space-y-6">
      {/* Gráfico PAR30 / PAR90 por producto */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Calidad de Cartera por Producto (PAR30 vs. PAR90)
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Porcentaje de cartera en mora mayor a 30 y 90 días sobre el saldo vigente.
          </p>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart
              data={CREDIT_PORTFOLIO_BY_PRODUCT}
              margin={{ top: 10, right: 20, left: 0, bottom: 5 }}
            >
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="product" stroke={axisColor} fontSize={12} />
              <YAxis stroke={axisColor} fontSize={12} tickFormatter={(v: number) => `${v}%`} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="par30" name="PAR30 (%)" fill="#f59e0b" radius={[6, 6, 0, 0]} />
              <Bar dataKey="par90" name="PAR90 (%)" fill="#f43f5e" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Tabla filtrable de alertas */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="flex flex-col gap-3 border-b border-slate-200 px-5 py-4 dark:border-slate-800 lg:flex-row lg:items-center lg:justify-between">
          <div>
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Alertas Operativas y de Riesgo ({filteredAlerts.length})
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Selecciona una alerta para abrir el panel de diagnóstico y recomendación.
            </p>
          </div>

          <div className="flex flex-col gap-2 sm:flex-row sm:items-center">
            <div className="flex flex-wrap gap-1.5">
              {SEVERITIES.map((sev) => {
                const active = severity === sev;
                return (
                  <button
                    key={sev}
                    type="button"
                    onClick={() => setSeverity(sev)}
                    className={`rounded-full px-3 py-1 text-xs font-medium transition ${
                      active
                        ? 'bg-cyan-600 text-white dark:bg-cyan-500 dark:text-slate-950'
                        : 'bg-slate-100 text-slate-600 hover:bg-slate-200 dark:bg-slate-800 dark:text-slate-300 dark:hover:bg-slate-700'
                    }`}
                  >
                    {sev}
                  </button>
                );
              })}
            </div>

            <div className="relative">
              <Search className="pointer-events-none absolute top-1/2 left-3 h-4 w-4 -translate-y-1/2 text-slate-400" />
              <input
                type="search"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Buscar alerta, ID o categoría..."
                aria-label="Buscar alertas"
                className="w-full rounded-lg border border-slate-200 bg-slate-50 py-1.5 pr-3 pl-9 text-xs text-slate-800 outline-none focus:border-cyan-500 focus:ring-2 focus:ring-cyan-500/20 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 sm:w-64"
              />
            </div>
          </div>
        </div>

        <div className="overflow-x-auto">
          {filteredAlerts.length === 0 ? (
            <div className="px-5 py-10 text-center text-sm text-slate-500 dark:text-slate-400">
              No se encontraron alertas que coincidan con los filtros actuales.
            </div>
          ) : (
            <table className="w-full text-left text-sm">
              <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-900 dark:text-slate-400">
                <tr>
                  <th className="px-5 py-3 font-semibold">ID / Alerta</th>
                  <th className="px-4 py-3 font-semibold">Canal</th>
                  <th className="px-4 py-3 font-semibold">Severidad</th>
                  <th className="px-4 py-3 font-semibold">Observado</th>
                  <th className="px-4 py-3 font-semibold">Estado</th>
                  <th className="px-5 py-3 text-right font-semibold">Detalle</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
                {filteredAlerts.map((alert) => {
                  const sevBadge =
                    alert.severity === 'Alta'
                      ? 'bg-rose-500/15 text-rose-700 dark:text-rose-300'
                      : alert.severity === 'Media'
                        ? 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        : 'bg-cyan-500/15 text-cyan-700 dark:text-cyan-300';

                  return (
                    <tr
                      key={alert.id}
                      onClick={() => setSelectedAlert(alert)}
                      className="cursor-pointer transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                    >
                      <td className="px-5 py-3.5">
                        <p className="font-mono text-[11px] font-semibold text-cyan-600 dark:text-cyan-400">
                          {alert.id} · {alert.category}
                        </p>
                        <p className="font-medium text-slate-900 dark:text-white">
                          {alert.title}
                        </p>
                      </td>
                      <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                        {alert.channel}
                      </td>
                      <td className="px-4 py-3.5">
                        <span className={`rounded-full px-2.5 py-0.5 text-xs font-semibold ${sevBadge}`}>
                          {alert.severity}
                        </span>
                      </td>
                      <td className="px-4 py-3.5 font-medium text-slate-800 dark:text-slate-200">
                        {alert.observedValue}
                      </td>
                      <td className="px-4 py-3.5 text-xs text-slate-600 dark:text-slate-400">
                        {alert.status}
                      </td>
                      <td className="px-5 py-3.5 text-right">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.stopPropagation();
                            setSelectedAlert(alert);
                          }}
                          className="inline-flex items-center gap-1 text-xs font-semibold text-cyan-600 hover:text-cyan-500 dark:text-cyan-400"
                        >
                          Ver
                          <ChevronRight className="h-4 w-4" />
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          )}
        </div>
      </section>

      <AlertDetailDrawer
        alert={selectedAlert}
        onClose={() => setSelectedAlert(null)}
      />
    </div>
  );
}
