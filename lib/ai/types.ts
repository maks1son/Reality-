import { z } from 'zod';

export type RevenueTrend = 'growing' | 'stable' | 'declining' | 'crashing';
export type MetricStatus = 'red' | 'amber' | 'green';
export type Severity = 'КРИТИЧНО' | 'ОПАСНО' | 'ВНИМАНИЕ';
export type VerdictSeverity = 'critical' | 'mixed' | 'stable';

export interface DiagnosticInput {
  companyName: string;
  industry: string;
  ageYears: number;
  monthlyRevenue: number;
  monthlyExpenses: number;
  totalDebt: number;
  revenueTrend: RevenueTrend;
  hasCashGaps: boolean;
  description: string;
  bankStatementSummary?: string;
}

export interface ComputedMetric {
  value: number;
  status: MetricStatus;
}

export interface ComputedMetrics {
  profitability: ComputedMetric;
  runwayMonths: ComputedMetric;
  debtBurden: ComputedMetric;
  riskIndex: ComputedMetric;
}

export const reportSchema = z.object({
  verdict: z.string().min(5),
  verdictSeverity: z.enum(['critical', 'mixed', 'stable']),
  metrics: z
    .array(
      z.object({
        label: z.string(),
        value: z.number(),
        unit: z.string(),
        status: z.enum(['red', 'amber', 'green']),
      }),
    )
    .length(4),
  pathologies: z
    .array(
      z.object({
        severity: z.enum(['КРИТИЧНО', 'ОПАСНО', 'ВНИМАНИЕ']),
        text: z.string().min(5),
      }),
    )
    .min(3)
    .max(5),
  scenarios: z.object({
    optimistic: z.object({ m3: z.string(), m6: z.string(), m12: z.string() }),
    realistic: z.object({ m3: z.string(), m6: z.string(), m12: z.string() }),
    pessimistic: z.object({ m3: z.string(), m6: z.string(), m12: z.string() }),
  }),
  prescriptions: z.array(z.string().min(5)).length(3),
});

export type DiagnosticReport = z.infer<typeof reportSchema>;
