import type {
  ComputedMetrics,
  DiagnosticInput,
  MetricStatus,
} from './types';

function statusByThresholds(
  value: number,
  green: number,
  amber: number,
  inverted = false,
): MetricStatus {
  if (inverted) {
    if (value <= green) return 'green';
    if (value <= amber) return 'amber';
    return 'red';
  }
  if (value >= green) return 'green';
  if (value >= amber) return 'amber';
  return 'red';
}

function round(n: number, digits = 2): number {
  const f = 10 ** digits;
  return Math.round(n * f) / f;
}

export function computeMetrics(input: DiagnosticInput): ComputedMetrics {
  const revenue = Math.max(input.monthlyRevenue, 0);
  const expenses = Math.max(input.monthlyExpenses, 0);
  const debt = Math.max(input.totalDebt, 0);

  // Profitability = (revenue - expenses) / revenue * 100
  const profitabilityValue =
    revenue > 0 ? ((revenue - expenses) / revenue) * 100 : -100;
  const profitability = {
    value: round(profitabilityValue, 2),
    status: statusByThresholds(profitabilityValue, 15, 7),
  };

  // Runway = current cushion in months. Approx: if profit > 0, infinite-ish;
  // we use net cash per month vs. expenses to estimate buffer in months.
  // Without explicit cash, runway = 1 / max(burn-rate, ε). We approximate
  // months-of-buffer from margin: if profit > 0, runway based on (profit / expenses) * 12 capped.
  // Practical heuristic: months of operations the business can sustain at current margin
  // before exhausting an implicit 1-month buffer (treating positive margin as buffer growth).
  const monthlyNet = revenue - expenses;
  let runway: number;
  if (monthlyNet > 0) {
    // positive: runway grows; cap at 12 mo
    runway = Math.min(12, 1 + (monthlyNet / Math.max(expenses, 1)) * 12);
  } else if (monthlyNet === 0) {
    runway = 1;
  } else {
    // burning cash: an implicit 3-mo cushion / monthly burn
    runway = Math.max(0.1, (3 * expenses) / Math.max(-monthlyNet, 1) / 12 + 0.5);
  }
  // Apply cash-gap and trend penalties
  if (input.hasCashGaps) runway *= 0.7;
  if (input.revenueTrend === 'declining') runway *= 0.85;
  if (input.revenueTrend === 'crashing') runway *= 0.5;

  const runwayMonths = {
    value: round(runway, 1),
    status: statusByThresholds(runway, 4, 2),
  };

  // Debt burden = total debt / annual revenue * 100
  const annualRevenue = revenue * 12;
  const debtBurdenValue = annualRevenue > 0 ? (debt / annualRevenue) * 100 : 999;
  const debtBurden = {
    value: round(debtBurdenValue, 1),
    status: statusByThresholds(debtBurdenValue, 50, 100, true),
  };

  // Risk index 0..100 — composite
  let risk = 0;
  // profitability contribution (lower margin = more risk)
  risk += Math.max(0, 30 - Math.min(profitabilityValue, 30)) * 1.0;
  // debt contribution
  risk += Math.min(debtBurdenValue, 200) * 0.15;
  // runway contribution (low runway = high risk)
  risk += Math.max(0, 6 - runway) * 4;
  // trend
  risk +=
    input.revenueTrend === 'crashing'
      ? 25
      : input.revenueTrend === 'declining'
        ? 12
        : input.revenueTrend === 'stable'
          ? 4
          : 0;
  if (input.hasCashGaps) risk += 10;
  // age (very young = riskier)
  if (input.ageYears < 1) risk += 8;
  else if (input.ageYears < 3) risk += 4;

  risk = Math.max(0, Math.min(100, risk));
  const riskIndex = {
    value: Math.round(risk),
    status: statusByThresholds(risk, 35, 60, true),
  };

  return { profitability, runwayMonths, debtBurden, riskIndex };
}
