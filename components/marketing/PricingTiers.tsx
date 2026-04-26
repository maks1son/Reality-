import Link from 'next/link';
import { cn } from '@/lib/utils';

export interface Tier {
  id: 'FREE' | 'MONTHLY' | 'YEARLY' | 'PREMIUM';
  name: string;
  price: string;
  period: string;
  description: string;
  features: string[];
  highlight?: boolean;
  cta: string;
  ctaHref: string;
}

export const TIERS: Tier[] = [
  {
    id: 'FREE',
    name: 'FREE',
    price: '0 ₽',
    period: 'навсегда',
    description: 'Знакомство с продуктом',
    features: [
      '1 диагностика в месяц',
      'Базовый отчёт',
      'Без выгрузки PDF',
    ],
    cta: 'Начать',
    ctaHref: '/login',
  },
  {
    id: 'MONTHLY',
    name: 'МЕСЯЧНЫЙ',
    price: '4 990 ₽',
    period: 'в месяц',
    description: 'Полная функциональность',
    features: [
      'Без лимитов на диагностики',
      'Полный отчёт + PDF',
      'Загрузка банковской выписки',
      'История 12 месяцев',
    ],
    highlight: true,
    cta: 'Подключить',
    ctaHref: '/pricing?tier=MONTHLY',
  },
  {
    id: 'YEARLY',
    name: 'ГОДОВОЙ',
    price: '39 900 ₽',
    period: 'в год',
    description: 'Экономия 33%',
    features: [
      'Всё из месячного',
      '−2 месяца в подарок',
      'Приоритетная очередь анализа',
      'История без ограничений',
    ],
    cta: 'Подключить',
    ctaHref: '/pricing?tier=YEARLY',
  },
  {
    id: 'PREMIUM',
    name: 'ПРЕМИУМ',
    price: '7 990 ₽',
    period: 'в месяц',
    description: 'Для команд и партнёров',
    features: [
      'Всё из месячного',
      'API для встраивания',
      'White-label отчёты',
      'Поддержка 24/7',
    ],
    cta: 'Связаться',
    ctaHref: '/pricing?tier=PREMIUM',
  },
];

export function PricingGrid({ extended = false }: { extended?: boolean }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-0 border-l border-t border-border bg-bg-card">
      {TIERS.map((tier) => (
        <div
          key={tier.id}
          className={cn(
            'border-r border-b border-border p-8 flex flex-col',
            tier.highlight && 'border-2 border-bg-blue-deep relative',
          )}
        >
          {tier.highlight && (
            <span className="absolute top-0 right-0 bg-bg-blue-deep text-text-on-blue px-3 py-1 text-[10px] font-mono uppercase tracking-[0.12em]">
              Популярный
            </span>
          )}
          <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
            {tier.name}
          </div>
          <div className="mt-4 font-mono text-[28px] text-bg-blue-deep leading-none">
            {tier.price}
          </div>
          <div className="mt-1 text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
            {tier.period}
          </div>
          <p className="mt-4 text-[13px] text-text-primary">{tier.description}</p>
          <ul className="mt-6 space-y-2 text-[13px] flex-1">
            {tier.features.map((f) => (
              <li key={f} className="flex items-start gap-2">
                <span className="mt-[7px] inline-block w-1.5 h-1.5 bg-bg-blue shrink-0" />
                <span>{f}</span>
              </li>
            ))}
          </ul>
          <Link
            href={tier.ctaHref}
            className={cn(
              'mt-8 inline-flex items-center justify-center px-5 py-3 text-[12px] font-mono uppercase tracking-[0.1em] transition-colors',
              tier.highlight
                ? 'bg-bg-blue-deep text-text-on-blue hover:bg-[#2a3a4f]'
                : 'border border-bg-blue text-bg-blue-deep hover:bg-bg-blue-subtle',
            )}
          >
            {tier.cta} →
          </Link>
          {extended && (
            <div className="mt-6 pt-6 border-t border-border text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
              ID: {tier.id}
            </div>
          )}
        </div>
      ))}
    </div>
  );
}
