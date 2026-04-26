import Link from 'next/link';
import { PricingGrid } from '@/components/marketing/PricingTiers';

export default function LandingPage() {
  return (
    <>
      <section className="bg-bg-primary">
        <div className="mx-auto max-w-6xl px-6 py-24 md:py-32">
          <div className="text-[12px] font-mono uppercase tracking-[0.16em] text-text-secondary mb-6">
            // VEXUM · клинический финансовый аналитик
          </div>
          <h1 className="font-serif text-bg-blue-deep leading-[1.05] text-[44px] md:text-[64px] max-w-[16ch]">
            Финансовая диагностика бизнеса за 5 минут
          </h1>
          <p className="mt-8 max-w-[60ch] text-[16px] text-text-primary leading-relaxed">
            Загрузите выписку — получите честный диагноз, прогноз и предписания.
            Без бухгалтера, без таблиц, без стыда.
          </p>
          <div className="mt-10 flex flex-wrap items-center gap-4">
            <Link
              href="/login"
              className="inline-flex items-center bg-bg-blue-deep text-text-on-blue px-7 py-4 text-[12px] font-mono uppercase tracking-[0.12em] hover:bg-[#2a3a4f]"
            >
              Начать диагностику →
            </Link>
            <Link
              href="/pricing"
              className="inline-flex items-center border border-bg-blue text-bg-blue-deep px-7 py-4 text-[12px] font-mono uppercase tracking-[0.12em] hover:bg-bg-blue-subtle"
            >
              Тарифы
            </Link>
          </div>
        </div>
      </section>

      <section className="bg-bg-blue-subtle">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="text-[12px] font-mono uppercase tracking-[0.16em] text-text-secondary">
            // Как это работает
          </div>
          <h2 className="mt-3 font-serif text-bg-blue-deep text-[32px] md:text-[42px]">
            Три шага до заключения
          </h2>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-3 gap-px bg-border">
            {[
              {
                num: '01',
                title: 'Заполните форму',
                body: 'Базовые цифры и описание ситуации в свободной форме. 3 минуты на ввод.',
              },
              {
                num: '02',
                title: 'Анализ AI',
                body: 'Метрики считаются детерминированно. Интерпретацию пишет Claude Sonnet.',
              },
              {
                num: '03',
                title: 'Получите отчёт',
                body: 'Вердикт, патологии, три сценария на 12 месяцев и три конкретных предписания.',
              },
            ].map((step) => (
              <div key={step.num} className="bg-bg-card p-8">
                <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-bg-blue">
                  {step.num}
                </div>
                <div className="mt-3 font-serif text-[22px] text-bg-blue-deep">
                  {step.title}
                </div>
                <p className="mt-3 text-[14px] text-text-primary leading-relaxed">
                  {step.body}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-bg-primary">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="text-[12px] font-mono uppercase tracking-[0.16em] text-text-secondary">
            // Что в отчёте
          </div>
          <h2 className="mt-3 font-serif text-bg-blue-deep text-[32px] md:text-[42px]">
            Структурированное заключение
          </h2>
          <div className="mt-12 grid grid-cols-1 md:grid-cols-2 gap-6">
            {[
              {
                k: 'ВЕРДИКТ',
                t: 'Одно предложение без воды',
                d: 'Прямой ответ на главный вопрос — выживет бизнес или нет, и при каких условиях.',
              },
              {
                k: 'МЕТРИКИ',
                t: '4 числа, которые имеют значение',
                d: 'Рентабельность, запас прочности, долговая нагрузка, индекс риска. Со светофором.',
              },
              {
                k: 'ПАТОЛОГИИ',
                t: 'Что именно сломано',
                d: 'Список конкретных проблем с пометкой [КРИТИЧНО], [ОПАСНО], [ВНИМАНИЕ].',
              },
              {
                k: 'СЦЕНАРИИ',
                t: 'Прогноз на 3, 6, 12 месяцев',
                d: 'Оптимистичный, реалистичный и пессимистичный — что вас ждёт в каждом из них.',
              },
              {
                k: 'ПРЕДПИСАНИЯ',
                t: '3 действия, которые надо сделать',
                d: 'Не «улучшить процессы», а «провести аудит расходов и срезать 12% за 30 дней».',
              },
              {
                k: 'PDF',
                t: 'Выгрузка для партнёров',
                d: 'Готовый формат для разговора с банком, инвестором или сооснователем.',
              },
            ].map((s) => (
              <div key={s.k} className="bg-bg-blue-subtle border border-border p-6">
                <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-bg-blue">
                  {s.k}
                </div>
                <div className="mt-2 font-serif text-[20px] text-bg-blue-deep">
                  {s.t}
                </div>
                <p className="mt-2 text-[13px] text-text-primary">{s.d}</p>
              </div>
            ))}
          </div>
        </div>
      </section>

      <section className="bg-bg-blue-subtle">
        <div className="mx-auto max-w-6xl px-6 py-20">
          <div className="text-[12px] font-mono uppercase tracking-[0.16em] text-text-secondary">
            // Цены
          </div>
          <h2 className="mt-3 font-serif text-bg-blue-deep text-[32px] md:text-[42px]">
            Прозрачные тарифы
          </h2>
          <div className="mt-12">
            <PricingGrid />
          </div>
        </div>
      </section>
    </>
  );
}
