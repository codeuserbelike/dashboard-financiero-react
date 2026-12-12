import { useMemo } from 'react';
import {
  Area,
  Bar,
  BarChart,
  CartesianGrid,
  ComposedChart,
  Legend,
  Line,
  ResponsiveContainer,
  Tooltip,
  XAxis,
  YAxis,
} from 'recharts';
import {
  Activity,
  CheckCircle2,
  Landmark,
  ShieldAlert,
} from 'lucide-react';
import type { MonthlyChannelRecord } from '../types/analytics';
import {
  aggregateChannelSummaries,
  buildMonthlyTrend,
  computeGlobalSuccessRate,
  computeMoMVariation,
  formatCompactTransactions,
  formatPortfolioCop,
  sortChannelsByMetric,
} from '../utils/metrics';
import { KpiCard } from './KpiCard';

interface OverviewTabProps {
  records: MonthlyChannelRecord[];
  isDark: boolean;
}

export function OverviewTab({ records, isDark }: OverviewTabProps) {
  const monthlyTrend = useMemo(() => buildMonthlyTrend(records), [records]);

  const channelBars = useMemo(() => {
    const summaries = aggregateChannelSummaries(records);
    return sortChannelsByMetric(summaries, 'transactions', 'desc').map((c) => ({
      channel: c.channel,
      transactionsMillions: Number((c.transactions / 1_000_000).toFixed(2)),
      volumeCopBillions: c.volumeCopBillions,
    }));
  }, [records]);

  const totalTransactions = useMemo(
    () => records.reduce((sum, r) => sum + r.transactions, 0),
    [records]
  );

  const globalSuccessRate = useMemo(
    () => computeGlobalSuccessRate(records),
    [records]
  );

  // Variaciones MoM calculadas con los dos últimos meses disponibles del periodo
  const latestMonth = monthlyTrend[monthlyTrend.length - 1];
  const prevMonth = monthlyTrend[monthlyTrend.length - 2];

  const txMoM =
    latestMonth && prevMonth
      ? computeMoMVariation(latestMonth.transactionsMillions, prevMonth.transactionsMillions)
      : 0;
  const successMoM =
    latestMonth && prevMonth
      ? computeMoMVariation(latestMonth.successRate, prevMonth.successRate)
      : 0;
  const portfolioMoM =
    latestMonth && prevMonth
      ? computeMoMVariation(
          latestMonth.activePortfolioCopBillions,
          prevMonth.activePortfolioCopBillions
        )
      : 0;
  const par30MoM =
    latestMonth && prevMonth
      ? computeMoMVariation(latestMonth.par30Rate, prevMonth.par30Rate)
      : 0;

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
      {/* 4 KPI Cards */}
      <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <KpiCard
          title="Transacciones"
          value={formatCompactTransactions(totalTransactions)}
          subtitle={`Acumulado del periodo (${monthlyTrend.length} meses)`}
          deltaPercent={txMoM}
          icon={<Activity className="h-4 w-4" />}
        />
        <KpiCard
          title="Tasa de Éxito"
          value={`${globalSuccessRate.toFixed(2)}%`}
          subtitle="Ponderada por volumen transaccional"
          deltaPercent={successMoM}
          icon={<CheckCircle2 className="h-4 w-4" />}
        />
        <KpiCard
          title="Cartera Activa"
          value={formatPortfolioCop(latestMonth?.activePortfolioCopBillions ?? 0)}
          subtitle={`Corte cierre ${latestMonth?.month ?? '—'} 2025`}
          deltaPercent={portfolioMoM}
          icon={<Landmark className="h-4 w-4" />}
        />
        <KpiCard
          title="PAR30 Cartera"
          value={`${(latestMonth?.par30Rate ?? 0).toFixed(2)}%`}
          subtitle="Cartera en riesgo > 30 días (menor es mejor)"
          deltaPercent={par30MoM}
          invertDeltaColor
          icon={<ShieldAlert className="h-4 w-4" />}
        />
      </div>

      {/* Gráficos principales */}
      <div className="grid grid-cols-1 gap-6 lg:grid-cols-12">
        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 lg:col-span-7">
          <div className="mb-4 flex flex-col gap-1 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <h2 className="text-base font-semibold text-slate-900 dark:text-white">
                Volumen Mensual y Tasa de Éxito
              </h2>
              <p className="text-xs text-slate-500 dark:text-slate-400">
                Millones de transacciones (área) vs. tasa de aprobación % (línea)
              </p>
            </div>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <ComposedChart data={monthlyTrend} margin={{ top: 10, right: 12, left: 0, bottom: 0 }}>
                <defs>
                  <linearGradient id="txGradient" x1="0" y1="0" x2="0" y2="1">
                    <stop offset="5%" stopColor="#06b6d4" stopOpacity={0.35} />
                    <stop offset="95%" stopColor="#06b6d4" stopOpacity={0.02} />
                  </linearGradient>
                </defs>
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} />
                <XAxis dataKey="month" stroke={axisColor} fontSize={12} />
                <YAxis
                  yAxisId="left"
                  stroke={axisColor}
                  fontSize={12}
                  tickFormatter={(v: number) => `${v}M`}
                />
                <YAxis
                  yAxisId="right"
                  orientation="right"
                  domain={[96, 100]}
                  stroke={axisColor}
                  fontSize={12}
                  tickFormatter={(v: number) => `${v}%`}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Legend wrapperStyle={{ fontSize: '12px' }} />
                <Area
                  yAxisId="left"
                  type="monotone"
                  dataKey="transactionsMillions"
                  name="Transacciones (M)"
                  stroke="#06b6d4"
                  strokeWidth={2}
                  fill="url(#txGradient)"
                />
                <Line
                  yAxisId="right"
                  type="monotone"
                  dataKey="successRate"
                  name="Tasa de Éxito (%)"
                  stroke="#10b981"
                  strokeWidth={2.5}
                  dot={{ r: 3 }}
                />
              </ComposedChart>
            </ResponsiveContainer>
          </div>
        </section>

        <section className="rounded-2xl border border-slate-200 bg-white p-5 shadow-sm dark:border-slate-800 dark:bg-slate-900/70 lg:col-span-5">
          <div className="mb-4">
            <h2 className="text-base font-semibold text-slate-900 dark:text-white">
              Distribución por Canal
            </h2>
            <p className="text-xs text-slate-500 dark:text-slate-400">
              Transacciones acumuladas en millones por canal bancario
            </p>
          </div>

          <div className="h-72 w-full">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart
                data={channelBars}
                layout="vertical"
                margin={{ top: 5, right: 20, left: 10, bottom: 5 }}
              >
                <CartesianGrid strokeDasharray="3 3" stroke={gridColor} horizontal={false} />
                <XAxis
                  type="number"
                  stroke={axisColor}
                  fontSize={12}
                  tickFormatter={(v: number) => `${v}M`}
                />
                <YAxis
                  type="category"
                  dataKey="channel"
                  stroke={axisColor}
                  fontSize={12}
                  width={95}
                />
                <Tooltip contentStyle={tooltipStyle} />
                <Bar
                  dataKey="transactionsMillions"
                  name="Transacciones (M)"
                  fill="#06b6d4"
                  radius={[0, 6, 6, 0]}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </section>
      </div>
    </div>
  );
}
