import { describe, expect, it } from 'vitest';
import { MONTHLY_CHANNEL_DATA, RISK_ALERTS } from '../data/financialData';
import type { MonthlyChannelRecord } from '../types/analytics';
import {
  aggregateChannelSummaries,
  computeGlobalSuccessRate,
  computeMoMVariation,
  filterAlerts,
  filterMonthlyRecords,
  sortChannelsByMetric,
} from './metrics';

describe('metrics utils', () => {
  it('calcula la tasa de éxito global ponderada por volumen', () => {
    const sample: MonthlyChannelRecord[] = [
      {
        ...MONTHLY_CHANNEL_DATA[0],
        transactions: 1_000,
        successfulTransactions: 990,
      },
      {
        ...MONTHLY_CHANNEL_DATA[1],
        transactions: 3_000,
        successfulTransactions: 2_910,
      },
    ];

    // (990 + 2910) / 4000 = 3900 / 4000 = 97.5%
    expect(computeGlobalSuccessRate(sample)).toBe(97.5);
    expect(computeGlobalSuccessRate([])).toBe(0);
  });

  it('calcula la variación MoM porcentual y maneja división por cero', () => {
    expect(computeMoMVariation(110, 100)).toBe(10);
    expect(computeMoMVariation(95, 100)).toBe(-5);
    expect(computeMoMVariation(50, 0)).toBe(0);
  });

  it('filtra alertas por severidad, canal y texto de búsqueda', () => {
    const highAlerts = filterAlerts(RISK_ALERTS, { severity: 'Alta' });
    expect(highAlerts.length).toBeGreaterThan(0);
    expect(highAlerts.every((a) => a.severity === 'Alta')).toBe(true);

    const qrAlerts = filterAlerts(RISK_ALERTS, {
      channel: 'App Móvil',
      query: 'QR',
    });
    expect(qrAlerts).toHaveLength(1);
    expect(qrAlerts[0].id).toBe('ALT-2025-102');
  });

  it('ordena canales por métrica de forma inmutable (asc y desc)', () => {
    const q4Records = filterMonthlyRecords(MONTHLY_CHANNEL_DATA, 'Q4', 'Todos');
    const summaries = aggregateChannelSummaries(q4Records);

    const byLatencyAsc = sortChannelsByMetric(summaries, 'p95LatencyMs', 'asc');
    expect(byLatencyAsc[0].p95LatencyMs).toBeLessThanOrEqual(
      byLatencyAsc[byLatencyAsc.length - 1].p95LatencyMs
    );

    const byTxDesc = sortChannelsByMetric(summaries, 'transactions', 'desc');
    expect(byTxDesc[0].channel).toBe('App Móvil');
    expect(byTxDesc[0].transactions).toBeGreaterThan(byTxDesc[1].transactions);
  });
});
