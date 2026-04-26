/**
 * Lightweight CSV parser. Handles double-quoted fields, escaped quotes ("")
 * and Windows/Unix line endings. Avoids pulling a heavy dep for a trivial job.
 */
export function parseCsv(input: string, delimiter = ','): string[][] {
  const rows: string[][] = [];
  let row: string[] = [];
  let field = '';
  let inQuotes = false;
  let i = 0;
  const len = input.length;

  while (i < len) {
    const ch = input[i];
    if (inQuotes) {
      if (ch === '"') {
        if (input[i + 1] === '"') {
          field += '"';
          i += 2;
          continue;
        }
        inQuotes = false;
        i++;
        continue;
      }
      field += ch;
      i++;
      continue;
    }
    if (ch === '"') {
      inQuotes = true;
      i++;
      continue;
    }
    if (ch === delimiter) {
      row.push(field);
      field = '';
      i++;
      continue;
    }
    if (ch === '\r') {
      i++;
      continue;
    }
    if (ch === '\n') {
      row.push(field);
      field = '';
      rows.push(row);
      row = [];
      i++;
      continue;
    }
    field += ch;
    i++;
  }
  if (field.length > 0 || row.length > 0) {
    row.push(field);
    rows.push(row);
  }
  return rows.filter((r) => r.some((c) => c.trim().length > 0));
}

export function detectDelimiter(sample: string): ',' | ';' | '\t' {
  const firstLine = sample.split(/\r?\n/, 1)[0] ?? '';
  const semi = (firstLine.match(/;/g) ?? []).length;
  const comma = (firstLine.match(/,/g) ?? []).length;
  const tab = (firstLine.match(/\t/g) ?? []).length;
  if (tab >= semi && tab >= comma) return '\t';
  if (semi >= comma) return ';';
  return ',';
}

export function parseRussianAmount(input: string): number {
  if (!input) return 0;
  // "1 234,56" -> 1234.56
  const cleaned = input
    .replace(/ /g, '')
    .replace(/\s/g, '')
    .replace(/,/, '.');
  const n = Number(cleaned);
  return Number.isFinite(n) ? n : 0;
}

export function parseRussianDate(input: string): Date | null {
  // accept DD.MM.YYYY or YYYY-MM-DD
  const trimmed = input.trim();
  let m = trimmed.match(/^(\d{2})\.(\d{2})\.(\d{4})/);
  if (m) {
    const [, dd, mm, yyyy] = m;
    return new Date(`${yyyy}-${mm}-${dd}T00:00:00`);
  }
  m = trimmed.match(/^(\d{4})-(\d{2})-(\d{2})/);
  if (m) {
    const [, yyyy, mm, dd] = m;
    return new Date(`${yyyy}-${mm}-${dd}T00:00:00`);
  }
  const d = new Date(trimmed);
  return Number.isNaN(d.getTime()) ? null : d;
}

export function aggregateMonthly(
  txs: Array<{ date: Date; amount: number; type: 'income' | 'expense' }>,
): Array<{ month: string; income: number; expense: number }> {
  const map = new Map<string, { income: number; expense: number }>();
  for (const tx of txs) {
    const key = `${tx.date.getFullYear()}-${String(tx.date.getMonth() + 1).padStart(2, '0')}`;
    const existing = map.get(key) ?? { income: 0, expense: 0 };
    if (tx.type === 'income') existing.income += tx.amount;
    else existing.expense += tx.amount;
    map.set(key, existing);
  }
  return Array.from(map.entries())
    .map(([month, { income, expense }]) => ({
      month,
      income: Math.round(income * 100) / 100,
      expense: Math.round(expense * 100) / 100,
    }))
    .sort((a, b) => a.month.localeCompare(b.month));
}
