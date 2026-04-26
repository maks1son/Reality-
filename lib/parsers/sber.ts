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
 * Сбербанк Бизнес — best-effort parser stub.
 * Real exports vary; we map by header keywords.
 */
export function parseSber(buffer: Buffer): ParsedStatement {
  const text = buffer.toString('utf8');
  const delim = detectDelimiter(text);
  const rows = parseCsv(text, delim);
  if (rows.length === 0) {
    return { transactions: [], monthlyAggregates: [], detectedFormat: 'sber' };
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
  const debitIdx = idx('дебет', 'списан', 'расход');
  const creditIdx = idx('кредит', 'поступлен', 'доход');
  const purposeIdx = idx('назначение', 'описание');

  const transactions: Transaction[] = [];
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const date = dateIdx >= 0 ? parseRussianDate(row[dateIdx] ?? '') : null;
    if (!date) continue;
    const description = (purposeIdx >= 0 ? row[purposeIdx] : '') ?? '';
    const credit = creditIdx >= 0 ? parseRussianAmount(row[creditIdx] ?? '') : 0;
    const debit = debitIdx >= 0 ? parseRussianAmount(row[debitIdx] ?? '') : 0;

    if (credit > 0) {
      transactions.push({
        date,
        amount: credit,
        type: 'income',
        category: categorize(description),
        description,
      });
    }
    if (debit > 0) {
      transactions.push({
        date,
        amount: debit,
        type: 'expense',
        category: categorize(description),
        description,
      });
    }
  }

  return {
    transactions,
    monthlyAggregates: aggregateMonthly(transactions),
    detectedFormat: 'sber',
  };
}
