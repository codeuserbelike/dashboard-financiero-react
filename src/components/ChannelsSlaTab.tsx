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
import { ArrowUpDown, CheckCircle2, AlertTriangle } from 'lucide-react';
import type {
  ChannelSortKey,
  MonthlyChannelRecord,
  SortDirection,
} from '../types/analytics';
import {
  aggregateChannelSummaries,
  formatCompactTransactions,
  sortChannelsByMetric,
} from '../utils/metrics';

interface ChannelsSlaTabProps {
  records: MonthlyChannelRecord[];
  isDark: boolean;
}

const COLUMNS: { key: ChannelSortKey; label: string }[] = [
  { key: 'transactions', label: 'Transacciones' },
  { key: 'successRate', label: 'Tasa Éxito' },
  { key: 'p95LatencyMs', label: 'Latencia P95' },
  { key: 'slaTargetMs', label: 'Meta SLA' },
  { key: 'volumeCopBillions', label: 'Monto (MM COP)' },
];

export function ChannelsSlaTab({ records, isDark }: ChannelsSlaTabProps) {
  const [sortKey, setSortKey] = useState<ChannelSortKey>('transactions');
  const [sortDir, setSortDir] = useState<SortDirection>('desc');

  const summaries = useMemo(() => {
    const agg = aggregateChannelSummaries(records);
    return sortChannelsByMetric(agg, sortKey, sortDir);
  }, [records, sortKey, sortDir]);

  const handleSort = (key: ChannelSortKey) => {
    if (key === sortKey) {
      setSortDir((prev) => (prev === 'desc' ? 'asc' : 'desc'));
    } else {
      setSortKey(key);
      setSortDir('desc');
    }
  };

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
      {/* Gráfico P95 vs Meta SLA */}
      <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="mb-4">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Latencia P95 vs. Objetivo SLA por Canal
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Comparación en milisegundos (ms). Canales con P95 por encima de la meta requieren atención operativa.
          </p>
        </div>

        <div className="h-72 w-full">
          <ResponsiveContainer width="100%" height="100%">
            <BarChart data={summaries} margin={{ top: 10, right: 20, left: 0, bottom: 5 }}>
              <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
              <XAxis dataKey="channel" stroke={axisColor} fontSize={12} />
              <YAxis stroke={axisColor} fontSize={12} tickFormatter={(v: number) => `${v}ms`} />
              <Tooltip contentStyle={tooltipStyle} />
              <Legend wrapperStyle={{ fontSize: '12px' }} />
              <Bar dataKey="p95LatencyMs" name="Latencia P95 (ms)" fill="#06b6d4" radius={[6, 6, 0, 0]} />
              <Bar dataKey="slaTargetMs" name="Objetivo SLA (ms)" fill="#64748b" radius={[6, 6, 0, 0]} />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </section>

      {/* Tabla ordenable de canales */}
      <section className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-sm dark:border-slate-800 dark:bg-slate-900/70">
        <div className="border-b border-slate-200 px-5 py-4 dark:border-slate-800">
          <h2 className="text-base font-semibold text-slate-900 dark:text-white">
            Comparativa Operativa de Canales
          </h2>
          <p className="text-xs text-slate-500 dark:text-slate-400">
            Haz clic en los encabezados de columna para ordenar por métrica.
          </p>
        </div>

        <div className="overflow-x-auto">
          <table className="w-full text-left text-sm">
            <thead className="bg-slate-50 text-xs uppercase tracking-wider text-slate-500 dark:bg-slate-900 dark:text-slate-400">
              <tr>
                <th className="px-5 py-3 font-semibold">Canal</th>
                {COLUMNS.map((col) => (
                  <th key={col.key} className="px-4 py-3 font-semibold">
                    <button
                      type="button"
                      onClick={() => handleSort(col.key)}
                      className={`inline-flex items-center gap-1 transition hover:text-cyan-600 dark:hover:text-cyan-400 ${
                        sortKey === col.key ? 'text-cyan-600 dark:text-cyan-400' : ''
                      }`}
                    >
                      <span>{col.label}</span>
                      <ArrowUpDown className="h-3.5 w-3.5" />
                    </button>
                  </th>
                ))}
                <th className="px-5 py-3 font-semibold">Estado SLA</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-200 dark:divide-slate-800">
              {summaries.map((item) => {
                const inTarget = item.slaStatus === 'En Meta';
                return (
                  <tr
                    key={item.channel}
                    className="transition hover:bg-slate-50/80 dark:hover:bg-slate-800/40"
                  >
                    <td className="px-5 py-3.5 font-semibold text-slate-900 dark:text-white">
                      {item.channel}
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      {formatCompactTransactions(item.transactions)}
                    </td>
                    <td className="px-4 py-3.5 font-medium text-emerald-600 dark:text-emerald-400">
                      {item.successRate.toFixed(2)}%
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      {item.p95LatencyMs} ms
                    </td>
                    <td className="px-4 py-3.5 text-slate-500 dark:text-slate-400">
                      ≤ {item.slaTargetMs} ms
                    </td>
                    <td className="px-4 py-3.5 text-slate-700 dark:text-slate-300">
                      ${item.volumeCopBillions.toLocaleString('es-CO')}
                    </td>
                    <td className="px-5 py-3.5">
                      <span
                        className={`inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-xs font-semibold ${
                          inTarget
                            ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300'
                            : 'bg-amber-500/15 text-amber-700 dark:text-amber-300'
                        }`}
                      >
                        {inTarget ? (
                          <CheckCircle2 className="h-3.5 w-3.5" />
                        ) : (
                          <AlertTriangle className="h-3.5 w-3.5" />
                        )}
                        {item.slaStatus}
                      </span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </section>
    </div>
  );
}
