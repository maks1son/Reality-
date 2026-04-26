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
 * Тинькофф Бизнес CSV. Typical headers (in Russian, semicolon-separated):
 *   Дата операции; Сумма поступления; Сумма списания; Назначение платежа; ...
 * We map by header name to be robust to column ordering changes.
 */
export function parseTinkoff(buffer: Buffer): ParsedStatement {
  const text = decode(buffer);
  const delim = detectDelimiter(text);
  const rows = parseCsv(text, delim);
  if (rows.length === 0) {
    return { transactions: [], monthlyAggregates: [], detectedFormat: 'tinkoff' };
  }

  const header = rows[0].map((h) => h.trim().toLowerCase());
  const idx = (...names: string[]): number => {
    for (const n of names) {
      const i = header.findIndex((h) => h.includes(n));
      if (i !== -1) return i;
    }
    return -1;
  };
  const dateIdx = idx('дата операции', 'дата');
  const incomeIdx = idx('сумма поступлен', 'поступлен');
  const expenseIdx = idx('сумма списан', 'списан');
  const purposeIdx = idx('назначение платежа', 'назначение', 'описание');

  const transactions: Transaction[] = [];
  for (let r = 1; r < rows.length; r++) {
    const row = rows[r];
    const date = dateIdx >= 0 ? parseRussianDate(row[dateIdx] ?? '') : null;
    if (!date) continue;
    const description = (purposeIdx >= 0 ? row[purposeIdx] : '') ?? '';
    const income = incomeIdx >= 0 ? parseRussianAmount(row[incomeIdx] ?? '') : 0;
    const expense = expenseIdx >= 0 ? parseRussianAmount(row[expenseIdx] ?? '') : 0;

    if (income > 0) {
      transactions.push({
        date,
        amount: income,
        type: 'income',
        category: categorize(description),
        description,
      });
    }
    if (expense > 0) {
      transactions.push({
        date,
        amount: expense,
        type: 'expense',
        category: categorize(description),
        description,
      });
    }
  }

  return {
    transactions,
    monthlyAggregates: aggregateMonthly(transactions),
    detectedFormat: 'tinkoff',
  };
}

function decode(buffer: Buffer): string {
  // Try UTF-8 first; fall back to windows-1251 for legacy exports.
  const utf8 = buffer.toString('utf8');
  if (!/�/.test(utf8)) return utf8;
  try {
    const decoder = new TextDecoder('windows-1251');
    return decoder.decode(buffer);
  } catch {
    return utf8;
  }
}
