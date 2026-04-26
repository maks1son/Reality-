import type { ComputedMetrics, DiagnosticInput } from './types';

export function buildSystemPrompt(): string {
  return `Ты — клинический финансовый аналитик VEXUM. Прямой, честный, без фальши.

ПРАВИЛА:
— Пиши на русском языке.
— Без воды, без вступлений, без оговорок про "проконсультируйтесь со специалистом".
— Без эмодзи. Без markdown. Без бэктиков. Без преамбул.
— Отвечай ТОЛЬКО валидным JSON по схеме ниже. Никакого текста до или после JSON.
— Тон: как старший партнёр, который видит цифры впервые и говорит правду в глаза.
— Все числовые метрики УЖЕ ПОСЧИТАНЫ за тебя — используй их дословно, не пересчитывай и не выдумывай.
— Твоя задача: интерпретация цифр, выявление патологий, написание сценариев и предписаний.
— Каждое предписание — конкретное действие с горизонтом и числом, а не общая фраза.

СХЕМА JSON (строго):
{
  "verdict": string,                 // одно предложение, без воды
  "verdictSeverity": "critical" | "mixed" | "stable",
  "metrics": [                       // ровно 4, в этом порядке: рентабельность, запас прочности, долговая нагрузка, индекс риска
    { "label": string, "value": number, "unit": string, "status": "red" | "amber" | "green" }
  ],
  "pathologies": [                   // 3-5 пунктов
    { "severity": "КРИТИЧНО" | "ОПАСНО" | "ВНИМАНИЕ", "text": string }
  ],
  "scenarios": {
    "optimistic":  { "m3": string, "m6": string, "m12": string },
    "realistic":   { "m3": string, "m6": string, "m12": string },
    "pessimistic": { "m3": string, "m6": string, "m12": string }
  },
  "prescriptions": [string, string, string]  // ровно 3, конкретных, действенных
}`;
}

export function buildUserPrompt(input: DiagnosticInput, metrics: ComputedMetrics): string {
  const trendMap: Record<string, string> = {
    growing: 'растёт',
    stable: 'стабильна',
    declining: 'падает',
    crashing: 'рушится',
  };

  const lines: string[] = [];
  lines.push('ДАННЫЕ ПО КОМПАНИИ:');
  lines.push(`Название: ${input.companyName}`);
  lines.push(`Сфера: ${input.industry}`);
  lines.push(`Возраст: ${input.ageYears} лет`);
  lines.push(`Средняя выручка/мес: ${input.monthlyRevenue.toLocaleString('ru-RU')} ₽`);
  lines.push(`Средние расходы/мес: ${input.monthlyExpenses.toLocaleString('ru-RU')} ₽`);
  lines.push(`Текущий долг: ${input.totalDebt.toLocaleString('ru-RU')} ₽`);
  lines.push(`Тренд выручки за 6 мес: ${trendMap[input.revenueTrend] ?? input.revenueTrend}`);
  lines.push(`Кассовые разрывы: ${input.hasCashGaps ? 'да' : 'нет'}`);
  lines.push('');
  lines.push('ОПИСАНИЕ ОТ ВЛАДЕЛЬЦА:');
  lines.push(input.description.trim() || '(не указано)');
  lines.push('');
  lines.push('РАСЧЁТНЫЕ МЕТРИКИ (использовать дословно, не пересчитывать):');
  lines.push(`— Рентабельность: ${metrics.profitability.value}% (статус: ${metrics.profitability.status})`);
  lines.push(`— Запас прочности: ${metrics.runwayMonths.value} мес (статус: ${metrics.runwayMonths.status})`);
  lines.push(`— Долговая нагрузка: ${metrics.debtBurden.value}% от годовой выручки (статус: ${metrics.debtBurden.status})`);
  lines.push(`— Индекс риска: ${metrics.riskIndex.value}/100 (статус: ${metrics.riskIndex.status})`);

  if (input.bankStatementSummary) {
    lines.push('');
    lines.push('ВЫПИСКА ИЗ БАНКА (агрегированно):');
    lines.push(input.bankStatementSummary);
  }

  lines.push('');
  lines.push('Сформируй заключение строго по схеме. Только JSON. Никакого текста до или после.');
  return lines.join('\n');
}
