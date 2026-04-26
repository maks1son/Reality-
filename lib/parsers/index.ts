import { parseAlfa } from './alfa';
import { parseSber } from './sber';
import { parseTinkoff } from './tinkoff';
import type { BankFormat, ParsedStatement } from './types';

export { parseAlfa, parseSber, parseTinkoff };
export type { BankFormat, ParsedStatement } from './types';

export function detectFormat(text: string): BankFormat {
  const head = text.slice(0, 2048).toLowerCase();
  if (head.includes('тинькофф') || head.includes('tinkoff')) return 'tinkoff';
  if (head.includes('сбер') || head.includes('sber')) return 'sber';
  if (head.includes('альфа') || head.includes('alfa')) return 'alfa';
  // Heuristic: Тинькофф exports use "Сумма поступления / Сумма списания"
  if (head.includes('сумма поступления') && head.includes('сумма списания')) {
    return 'tinkoff';
  }
  if (head.includes('дебет') || head.includes('кредит')) return 'sber';
  return 'tinkoff';
}

export function parseStatement(
  buffer: Buffer,
  hint?: BankFormat,
): ParsedStatement {
  const format = hint ?? detectFormat(buffer.toString('utf8'));
  switch (format) {
    case 'tinkoff':
      return parseTinkoff(buffer);
    case 'sber':
      return parseSber(buffer);
    case 'alfa':
      return parseAlfa(buffer);
  }
}

export function summarizeStatement(parsed: ParsedStatement): string {
  if (parsed.monthlyAggregates.length === 0) return 'Пустая выписка';
  const lines: string[] = [];
  lines.push(`Формат: ${parsed.detectedFormat}, операций: ${parsed.transactions.length}`);
  for (const m of parsed.monthlyAggregates) {
    lines.push(
      `${m.month}: доход ${m.income.toLocaleString('ru-RU')} ₽, расход ${m.expense.toLocaleString('ru-RU')} ₽`,
    );
  }
  // top categories of expense
  const byCategory = new Map<string, number>();
  for (const t of parsed.transactions) {
    if (t.type !== 'expense') continue;
    byCategory.set(t.category, (byCategory.get(t.category) ?? 0) + t.amount);
  }
  const top = Array.from(byCategory.entries())
    .sort((a, b) => b[1] - a[1])
    .slice(0, 5);
  if (top.length > 0) {
    lines.push('Структура расходов (по категориям):');
    for (const [c, v] of top) {
      lines.push(`  ${c}: ${v.toLocaleString('ru-RU')} ₽`);
    }
  }
  return lines.join('\n');
}
