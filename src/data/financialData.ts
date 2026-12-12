import type {
  ChannelName,
  CreditProductPortfolio,
  MonthlyChannelRecord,
  PeriodFilter,
  RiskAlert,
} from '../types/analytics';

/**
 * Datos 100% sintéticos generados para "Banco Caribe Digital" (entidad ficticia).
 * Representan 12 meses de operación (2025) a través de 5 canales bancarios,
 * cartera de crédito por producto y alertas operativas/de riesgo.
 */

export const CHANNELS: ChannelName[] = [
  'App Móvil',
  'Web',
  'ATM',
  'Sucursal',
  'Corresponsal',
];

interface MonthMeta {
  month: string;
  monthIndex: number;
  quarter: Exclude<PeriodFilter, 'Año Completo'>;
  seasonality: number;
  portfolioCopBillions: number;
  par30Rate: number;
}

const MONTHS: MonthMeta[] = [
  { month: 'Ene', monthIndex: 1, quarter: 'Q1', seasonality: 0.94, portfolioCopBillions: 18420, par30Rate: 4.18 },
  { month: 'Feb', monthIndex: 2, quarter: 'Q1', seasonality: 0.92, portfolioCopBillions: 18590, par30Rate: 4.12 },
  { month: 'Mar', monthIndex: 3, quarter: 'Q1', seasonality: 0.98, portfolioCopBillions: 18810, par30Rate: 4.05 },
  { month: 'Abr', monthIndex: 4, quarter: 'Q2', seasonality: 0.96, portfolioCopBillions: 18980, par30Rate: 3.98 },
  { month: 'May', monthIndex: 5, quarter: 'Q2', seasonality: 1.02, portfolioCopBillions: 19240, par30Rate: 3.92 },
  { month: 'Jun', monthIndex: 6, quarter: 'Q2', seasonality: 1.08, portfolioCopBillions: 19510, par30Rate: 3.89 },
  { month: 'Jul', monthIndex: 7, quarter: 'Q3', seasonality: 1.04, portfolioCopBillions: 19730, par30Rate: 3.95 },
  { month: 'Ago', monthIndex: 8, quarter: 'Q3', seasonality: 1.06, portfolioCopBillions: 19980, par30Rate: 3.88 },
  { month: 'Sep', monthIndex: 9, quarter: 'Q3', seasonality: 1.09, portfolioCopBillions: 20210, par30Rate: 3.81 },
  { month: 'Oct', monthIndex: 10, quarter: 'Q4', seasonality: 1.12, portfolioCopBillions: 20540, par30Rate: 3.76 },
  { month: 'Nov', monthIndex: 11, quarter: 'Q4', seasonality: 1.18, portfolioCopBillions: 20890, par30Rate: 3.71 },
  { month: 'Dic', monthIndex: 12, quarter: 'Q4', seasonality: 1.29, portfolioCopBillions: 21340, par30Rate: 3.64 },
];

interface ChannelBaseline {
  channel: ChannelName;
  baseTx: number;
  baseSuccessRate: number;
  baseLatencyMs: number;
  slaTargetMs: number;
  avgTicketCopMillions: number;
}

const CHANNEL_BASELINES: ChannelBaseline[] = [
  {
    channel: 'App Móvil',
    baseTx: 4_850_000,
    baseSuccessRate: 0.992,
    baseLatencyMs: 285,
    slaTargetMs: 350,
    avgTicketCopMillions: 0.34,
  },
  {
    channel: 'Web',
    baseTx: 2_320_000,
    baseSuccessRate: 0.988,
    baseLatencyMs: 410,
    slaTargetMs: 450,
    avgTicketCopMillions: 0.88,
  },
  {
    channel: 'Corresponsal',
    baseTx: 1_940_000,
    baseSuccessRate: 0.979,
    baseLatencyMs: 640,
    slaTargetMs: 600,
    avgTicketCopMillions: 0.29,
  },
  {
    channel: 'ATM',
    baseTx: 1_410_000,
    baseSuccessRate: 0.984,
    baseLatencyMs: 520,
    slaTargetMs: 550,
    avgTicketCopMillions: 0.42,
  },
  {
    channel: 'Sucursal',
    baseTx: 490_000,
    baseSuccessRate: 0.995,
    baseLatencyMs: 790,
    slaTargetMs: 750,
    avgTicketCopMillions: 2.35,
  },
];

/**
 * Dataset mensual determinístico (12 meses x 5 canales = 60 registros).
 */
export const MONTHLY_CHANNEL_DATA: MonthlyChannelRecord[] = MONTHS.flatMap((m) =>
  CHANNEL_BASELINES.map((c, idx) => {
    // Crecimiento digital progresivo para App Móvil y leve variación determinística
    const digitalBoost = c.channel === 'App Móvil' ? 1 + m.monthIndex * 0.015 : 1;
    const wave = ((m.monthIndex + idx) % 3 - 1) * 0.008;
    const transactions = Math.round(c.baseTx * m.seasonality * digitalBoost * (1 + wave));

    // Pequeña degradación controlada en meses pico (Jun, Nov, Dic) para reflejar operación real
    const peakPenalty = m.monthIndex === 6 || m.monthIndex === 12 ? 0.004 : 0;
    const successRate = Math.min(0.998, Math.max(0.955, c.baseSuccessRate - peakPenalty + wave * 0.25));
    const successfulTransactions = Math.round(transactions * successRate);

    const latencyDrift = Math.round(((m.monthIndex * 7 + idx * 13) % 45) - 18);
    const peakLatency = m.monthIndex === 12 ? 32 : m.monthIndex === 11 ? 18 : 0;
    const p95LatencyMs = c.baseLatencyMs + latencyDrift + peakLatency;

    const volumeCopBillions = Number(
      ((transactions * c.avgTicketCopMillions) / 1_000).toFixed(1)
    );

    return {
      month: m.month,
      monthIndex: m.monthIndex,
      quarter: m.quarter,
      channel: c.channel,
      transactions,
      successfulTransactions,
      p95LatencyMs,
      slaTargetMs: c.slaTargetMs,
      volumeCopBillions,
      activePortfolioCopBillions: m.portfolioCopBillions,
      par30Rate: m.par30Rate,
    };
  })
);

export const CREDIT_PORTFOLIO_BY_PRODUCT: CreditProductPortfolio[] = [
  {
    product: 'Vivienda',
    balanceCopBillions: 6_840,
    par30: 2.4,
    par90: 1.1,
    activeClients: 48_200,
  },
  {
    product: 'Libre Inversión',
    balanceCopBillions: 5_420,
    par30: 4.3,
    par90: 2.1,
    activeClients: 162_500,
  },
  {
    product: 'Tarjeta de Crédito',
    balanceCopBillions: 4_190,
    par30: 5.1,
    par90: 2.6,
    activeClients: 318_400,
  },
  {
    product: 'Vehículo',
    balanceCopBillions: 2_980,
    par30: 3.1,
    par90: 1.4,
    activeClients: 39_100,
  },
  {
    product: 'Microcrédito',
    balanceCopBillions: 1_910,
    par30: 6.2,
    par90: 3.3,
    activeClients: 74_800,
  },
];

export const RISK_ALERTS: RiskAlert[] = [
  {
    id: 'ALT-2025-104',
    title: 'Latencia P95 supera SLA en Corresponsal Bancario',
    channel: 'Corresponsal',
    severity: 'Alta',
    category: 'Latencia SLA',
    status: 'Abierta',
    detectedAt: '2025-12-12 09:42',
    metricLabel: 'Latencia P95',
    observedValue: '678 ms',
    thresholdValue: '≤ 600 ms',
    summary:
      'Incremento sostenido en tiempos de respuesta del gateway de corresponsales en la región Caribe durante franja de quincena.',
    recommendation:
      'Escalar réplicas del microservicio de autorización POS y activar caché de validación de comercios habilitados.',
  },
  {
    id: 'ALT-2025-103',
    title: 'Repunte de PAR30 en cartera de Microcrédito',
    channel: 'Sucursal',
    severity: 'Alta',
    category: 'Riesgo de Crédito',
    status: 'En Investigación',
    detectedAt: '2025-12-11 16:15',
    metricLabel: 'PAR30 Producto',
    observedValue: '6.2%',
    thresholdValue: '≤ 5.5%',
    summary:
      'La cohorte originada en Q2 presenta deterioro en mora temprana (30–59 días), concentrada en créditos comerciales de ticket bajo.',
    recommendation:
      'Priorizar campaña preventiva de cobranza digital vía WhatsApp/App y recalibrar score de originación para nuevas solicitudes.',
  },
  {
    id: 'ALT-2025-102',
    title: 'Aumento de rechazos por timeout en pagos QR',
    channel: 'App Móvil',
    severity: 'Media',
    category: 'Tasa de Rechazo',
    status: 'En Investigación',
    detectedAt: '2025-12-11 11:20',
    metricLabel: 'Tasa de Rechazo',
    observedValue: '1.42%',
    thresholdValue: '≤ 1.00%',
    summary:
      'Se detectaron timeouts intermitentes en transferencias inmediatas entre 12:00 y 13:30 horas durante pico de transacciones.',
    recommendation:
      'Revisar pool de conexiones hacia la cámara de compensación y aplicar circuit breaker con reintento idempotente.',
  },
  {
    id: 'ALT-2025-101',
    title: 'Latencia P95 en Sucursal por encima del objetivo',
    channel: 'Sucursal',
    severity: 'Media',
    category: 'Latencia SLA',
    status: 'Abierta',
    detectedAt: '2025-12-10 14:05',
    metricLabel: 'Latencia P95',
    observedValue: '812 ms',
    thresholdValue: '≤ 750 ms',
    summary:
      'Consultas de validación biométrica en ventanilla presentaron latencia elevada en 14 oficinas principales.',
    recommendation:
      'Optimizar índice compuesto en tabla de auditoría biométrica y monitorear ancho de banda MPLS de oficinas críticas.',
  },
  {
    id: 'ALT-2025-099',
    title: 'Pico atípico de consultas de saldo en Web',
    channel: 'Web',
    severity: 'Baja',
    category: 'Anomalía de Volumen',
    status: 'Mitigada',
    detectedAt: '2025-12-09 20:30',
    metricLabel: 'Volumen Horario',
    observedValue: '+38% vs promedio',
    thresholdValue: '≤ +25%',
    summary:
      'Incremento de tráfico en portal empresarial coincidente con cierre de nómina y descarga masiva de extractos.',
    recommendation:
      'Mantener auto-scaling programado para días 15 y 30 de cada mes; sin impacto en tasa de éxito.',
  },
  {
    id: 'ALT-2025-097',
    title: 'Disponibilidad preventiva de efectivo en red ATM',
    channel: 'ATM',
    severity: 'Baja',
    category: 'Anomalía de Volumen',
    status: 'Mitigada',
    detectedAt: '2025-12-08 08:15',
    metricLabel: 'Retiros Fallidos por Efectivo',
    observedValue: '0.68%',
    thresholdValue: '≤ 0.80%',
    summary:
      'Cajeros en centros comerciales registraron alta rotación de efectivo previo al fin de semana festivo.',
    recommendation:
      'Ajustar cronograma de aprovisionamiento predictivo con el modelo de demanda por ubicación.',
  },
];
