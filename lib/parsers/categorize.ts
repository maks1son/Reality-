import type { Category } from './types';

const RULES: Array<{ category: Category; patterns: RegExp[] }> = [
  {
    category: 'налоги',
    patterns: [
      /налог/i,
      /\bндс\b/i,
      /\bндфл\b/i,
      /страх(овые)? взнос/i,
      /\bифнс\b/i,
      /\bфнс\b/i,
      /\bфсс\b/i,
      /\bпфр\b/i,
      /пенсионн/i,
    ],
  },
  {
    category: 'ФОТ',
    patterns: [
      /зарплат/i,
      /\bфот\b/i,
      /оклад/i,
      /премия/i,
      /выплата сотруднику/i,
      /заработная плат/i,
      /выдача под отчёт/i,
      /под отчет/i,
    ],
  },
  {
    category: 'аренда',
    patterns: [
      /аренд/i,
      /субаренд/i,
      /за помещение/i,
      /коммунальн/i,
      /\bжкх\b/i,
    ],
  },
  {
    category: 'маркетинг',
    patterns: [
      /реклам/i,
      /маркетинг/i,
      /\byandex\b.*директ/i,
      /\bдирект\b/i,
      /\bvk\b.*рекл/i,
      /таргет/i,
      /\bseo\b/i,
      /smm/i,
      /продвижени/i,
    ],
  },
  {
    category: 'поставщики',
    patterns: [
      /поставщик/i,
      /оплата по договор/i,
      /оплата за товар/i,
      /оплата за услуг/i,
      /\bопт\b/i,
      /закупк/i,
    ],
  },
];

export function categorize(description: string): Category {
  for (const rule of RULES) {
    for (const pattern of rule.patterns) {
      if (pattern.test(description)) return rule.category;
    }
  }
  return 'прочее';
}
