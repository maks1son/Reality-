import { categorize } from './categorize';
import {
  aggregateMonthly,
  detectDelimiter,
  parseCsv,
  parseRussianAmount,
  parseRussianDate,
} from './csv';
import type { ParsedStatement, Transaction } from './types';

/**
 * Альфа-Бизнес — best-effort parser stub.
 */
export function parseAlfa(buffer: Buffer): ParsedStatement {
  const text = buffer.toString('utf8');
  const delim = detectDelimiter(text);
  const rows = parseCsv(text, delim);
  if (rows.length === 0) {
    return { transactions: [], monthlyAggregates: [], detectedFormat: 'alfa' };
  }

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const idx = (...names: string[]): number => {
    for (const n of names) {
      const i = header.findIndex((h) => h.includes(n));
      if (i !== -1) return i;
    }
    return -1;
  };
  const dateIdx = idx('дата');
  const amountIdx = idx('сумма');
  const directionIdx = idx('тип', 'направлен');
  const purposeIdx = idx('назначение', 'описание', 'комментар');

  const transactions: Transaction[] = [];
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const date = dateIdx >= 0 ? parseRussianDate(row[dateIdx] ?? '') : null;
    if (!date) continue;
    const amount = amountIdx >= 0 ? parseRussianAmount(row[amountIdx] ?? '') : 0;
    if (amount === 0) continue;
    const dir = directionIdx >= 0 ? (row[directionIdx] ?? '').toLowerCase() : '';
    const description = (purposeIdx >= 0 ? row[purposeIdx] : '') ?? '';
    const isIncome =
      amount > 0 &&
      (dir.includes('поступ') || dir.includes('кредит') || dir.includes('доход'));
    const isExpense =
      amount < 0 ||
      dir.includes('списан') ||
      dir.includes('дебет') ||
      dir.includes('расход');

    if (isIncome) {
      transactions.push({
        date,
        amount: Math.abs(amount),
        type: 'income',
        category: categorize(description),
        description,
      });
    } else if (isExpense) {
      transactions.push({
        date,
        amount: Math.abs(amount),
        type: 'expense',
        category: categorize(description),
        description,
      });
    }
  }

  return {
    transactions,
    monthlyAggregates: aggregateMonthly(transactions),
    detectedFormat: 'alfa',
  };
}
