export type ChannelName =
  | 'App Móvil'
  | 'Web'
  | 'ATM'
  | 'Sucursal'
  | 'Corresponsal';

export type ChannelFilter = 'Todos' | ChannelName;

export type PeriodFilter = 'Año Completo' | 'Q1' | 'Q2' | 'Q3' | 'Q4';

export type DashboardTab = 'overview' | 'channels' | 'alerts';

export type AlertSeverity = 'Alta' | 'Media' | 'Baja';

export type SeverityFilter = 'Todas' | AlertSeverity;

export type SlaStatus = 'En Meta' | 'En Alerta';

export type ChannelSortKey =
  | 'transactions'
  | 'successRate'
  | 'p95LatencyMs'
  | 'slaTargetMs'
  | 'volumeCopBillions';

export type SortDirection = 'asc' | 'desc';

export interface MonthlyChannelRecord {
  /** Mes en formato corto: "Ene", "Feb", ..., "Dic" */
  month: string;
  /** Índice numérico del mes (1 = Enero, 12 = Diciembre) */
  monthIndex: number;
  quarter: Exclude<PeriodFilter, 'Año Completo'>;
  channel: ChannelName;
  /** Número total de transacciones en el mes */
  transactions: number;
  /** Transacciones aprobadas/exitosas */
  successfulTransactions: number;
  /** Latencia percentil 95 en milisegundos */
  p95LatencyMs: number;
  /** Objetivo SLA de latencia P95 en milisegundos */
  slaTargetMs: number;
  /** Monto transaccionado en miles de millones de COP */
  volumeCopBillions: number;
  /** Cartera activa consolidada del banco ese mes (miles de millones COP) */
  activePortfolioCopBillions: number;
  /** Índice PAR30 mensual (%) */
  par30Rate: number;
}

export interface ChannelSummary {
  channel: ChannelName;
  transactions: number;
  successfulTransactions: number;
  successRate: number;
  p95LatencyMs: number;
  slaTargetMs: number;
  volumeCopBillions: number;
  slaStatus: SlaStatus;
}

export interface CreditProductPortfolio {
  product: string;
  balanceCopBillions: number;
  par30: number;
  par90: number;
  activeClients: number;
}

export interface RiskAlert {
  id: string;
  title: string;
  channel: ChannelName;
  severity: AlertSeverity;
  category: 'Latencia SLA' | 'Tasa de Rechazo' | 'Riesgo de Crédito' | 'Anomalía de Volumen';
  status: 'Abierta' | 'En Investigación' | 'Mitigada';
  detectedAt: string;
  metricLabel: string;
  observedValue: string;
  thresholdValue: string;
  summary: string;
  recommendation: string;
}
