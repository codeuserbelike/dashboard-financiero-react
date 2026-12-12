import type {
  ChannelFilter,
  ChannelName,
  ChannelSortKey,
  ChannelSummary,
  MonthlyChannelRecord,
  PeriodFilter,
  RiskAlert,
  SeverityFilter,
  SortDirection,
} from '../types/analytics';

/**
 * Calcula la tasa de éxito global ponderada por volumen de transacciones (%).
 * Retorna 0 si no existen transacciones.
 */
export function computeGlobalSuccessRate(records: MonthlyChannelRecord[]): number {
  const totals = records.reduce(
    (acc, item) => {
      acc.transactions += item.transactions;
      acc.successful += item.successfulTransactions;
      return acc;
    },
    { transactions: 0, successful: 0 }
  );

  if (totals.transactions === 0) {
    return 0;
  }

  return Number(((totals.successful / totals.transactions) * 100).toFixed(2));
}

/**
 * Calcula la variación porcentual mes a mes (MoM) entre el valor actual y el anterior.
 * Ejemplo: current=110, previous=100 -> 10.0 (%).
 */
export function computeMoMVariation(current: number, previous: number): number {
  if (previous === 0) {
    return 0;
  }
  return Number((((current - previous) / previous) * 100).toFixed(2));
}

/**
 * Filtra registros mensuales por periodo (Año Completo o Q1–Q4) y canal.
 */
export function filterMonthlyRecords(
  records: MonthlyChannelRecord[],
  period: PeriodFilter,
  channel: ChannelFilter
): MonthlyChannelRecord[] {
  return records.filter((item) => {
    const matchesPeriod = period === 'Año Completo' || item.quarter === period;
    const matchesChannel = channel === 'Todos' || item.channel === channel;
    return matchesPeriod && matchesChannel;
  });
}

/**
 * Consolida el rendimiento por canal para tablas comparativas y gráficos SLA.
 */
export function aggregateChannelSummaries(
  records: MonthlyChannelRecord[]
): ChannelSummary[] {
  const map = new Map<
    ChannelName,
    {
      transactions: number;
      successfulTransactions: number;
      latencySum: number;
      slaTargetMs: number;
      volumeCopBillions: number;
      count: number;
    }
  >();

  for (const r of records) {
    const existing = map.get(r.channel);
    if (existing) {
      existing.transactions += r.transactions;
      existing.successfulTransactions += r.successfulTransactions;
      existing.latencySum += r.p95LatencyMs;
      existing.volumeCopBillions += r.volumeCopBillions;
      existing.count += 1;
    } else {
      map.set(r.channel, {
        transactions: r.transactions,
        successfulTransactions: r.successfulTransactions,
        latencySum: r.p95LatencyMs,
        slaTargetMs: r.slaTargetMs,
        volumeCopBillions: r.volumeCopBillions,
        count: 1,
      });
    }
  }

  return Array.from(map.entries()).map(([channel, agg]) => {
    const successRate =
      agg.transactions === 0
        ? 0
        : Number(((agg.successfulTransactions / agg.transactions) * 100).toFixed(2));
    const p95LatencyMs = Math.round(agg.latencySum / agg.count);
    const slaStatus = p95LatencyMs <= agg.slaTargetMs ? 'En Meta' : 'En Alerta';

    return {
      channel,
      transactions: agg.transactions,
      successfulTransactions: agg.successfulTransactions,
      successRate,
      p95LatencyMs,
      slaTargetMs: agg.slaTargetMs,
      volumeCopBillions: Number(agg.volumeCopBillions.toFixed(1)),
      slaStatus,
    };
  });
}

/**
 * Ordena resúmenes de canales por una métrica específica sin mutar el arreglo original.
 */
export function sortChannelsByMetric(
  channels: ChannelSummary[],
  sortKey: ChannelSortKey,
  direction: SortDirection = 'desc'
): ChannelSummary[] {
  const multiplier = direction === 'asc' ? 1 : -1;
  return [...channels].sort((a, b) => (a[sortKey] - b[sortKey]) * multiplier);
}

/**
 * Filtra alertas por severidad, canal y texto libre (título, ID, categoría o resumen).
 */
export function filterAlerts(
  alerts: RiskAlert[],
  options: {
    severity?: SeverityFilter;
    channel?: ChannelFilter;
    query?: string;
  }
): RiskAlert[] {
  const severity = options.severity ?? 'Todas';
  const channel = options.channel ?? 'Todos';
  const normalizedQuery = (options.query ?? '').trim().toLowerCase();

  return alerts.filter((alert) => {
    const matchesSeverity = severity === 'Todas' || alert.severity === severity;
    const matchesChannel = channel === 'Todos' || alert.channel === channel;
    const matchesQuery =
      normalizedQuery === '' ||
      alert.title.toLowerCase().includes(normalizedQuery) ||
      alert.id.toLowerCase().includes(normalizedQuery) ||
      alert.category.toLowerCase().includes(normalizedQuery) ||
      alert.summary.toLowerCase().includes(normalizedQuery);

    return matchesSeverity && matchesChannel && matchesQuery;
  });
}

export interface MonthlyChartPoint {
  month: string;
  monthIndex: number;
  transactionsMillions: number;
  successRate: number;
  activePortfolioCopBillions: number;
  par30Rate: number;
}

/**
 * Agrupa registros por mes para alimentar gráficos de tendencia temporal.
 */
export function buildMonthlyTrend(records: MonthlyChannelRecord[]): MonthlyChartPoint[] {
  const byMonth = new Map<
    number,
    {
      month: string;
      transactions: number;
      successful: number;
      activePortfolioCopBillions: number;
      par30Rate: number;
    }
  >();

  for (const r of records) {
    const current = byMonth.get(r.monthIndex);
    if (current) {
      current.transactions += r.transactions;
      current.successful += r.successfulTransactions;
    } else {
      byMonth.set(r.monthIndex, {
        month: r.month,
        transactions: r.transactions,
        successful: r.successfulTransactions,
        activePortfolioCopBillions: r.activePortfolioCopBillions,
        par30Rate: r.par30Rate,
      });
    }
  }

  return Array.from(byMonth.entries())
    .sort(([a], [b]) => a - b)
    .map(([monthIndex, v]) => ({
      month: v.month,
      monthIndex,
      transactionsMillions: Number((v.transactions / 1_000_000).toFixed(2)),
      successRate:
        v.transactions === 0
          ? 0
          : Number(((v.successful / v.transactions) * 100).toFixed(2)),
      activePortfolioCopBillions: v.activePortfolioCopBillions,
      par30Rate: v.par30Rate,
    }));
}

/** Formatea millones de transacciones (ej. 12.4M) */
export function formatCompactTransactions(count: number): string {
  if (count >= 1_000_000) {
    return `${(count / 1_000_000).toFixed(1)}M`;
  }
  if (count >= 1_000) {
    return `${(count / 1_000).toFixed(1)}K`;
  }
  return count.toLocaleString('es-CO');
}

/** Formatea montos en billones/miles de millones de COP */
export function formatPortfolioCop(billionsCop: number): string {
  if (billionsCop >= 1_000) {
    return `$${(billionsCop / 1_000).toFixed(2)}B COP`;
  }
  return `$${billionsCop.toLocaleString('es-CO')} MM`;
}
