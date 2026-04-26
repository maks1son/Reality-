import { PricingGrid } from '@/components/marketing/PricingTiers';

export const metadata = {
  title: 'Тарифы — VEXUM',
};

export default function PricingPage() {
  return (
    <section className="bg-bg-primary">
      <div className="mx-auto max-w-6xl px-6 py-20">
        <div className="text-[12px] font-mono uppercase tracking-[0.16em] text-text-secondary">
          // Тарифы
        </div>
        <h1 className="mt-3 font-serif text-bg-blue-deep text-[36px] md:text-[52px] max-w-[18ch]">
          Платите только за то, что используете
        </h1>
        <p className="mt-4 max-w-[60ch] text-[15px] text-text-primary">
          Все тарифы можно отменить в один клик. Платежи через ЮKassa, чеки в ФНС
          уходят автоматически.
        </p>
        <div className="mt-12">
          <PricingGrid extended />
        </div>

        <div className="mt-20 grid grid-cols-1 md:grid-cols-3 gap-6">
          <div className="border border-border bg-bg-card p-6">
            <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
              Возврат
            </div>
            <p className="mt-2 text-[14px]">
              7 дней на возврат с момента оплаты. Без вопросов и условий.
            </p>
          </div>
          <div className="border border-border bg-bg-card p-6">
            <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
              Безопасность
            </div>
            <p className="mt-2 text-[14px]">
              Платежи через ЮKassa, выписки шифруются и не передаются третьим
              лицам.
            </p>
          </div>
          <div className="border border-border bg-bg-card p-6">
            <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
              Налоги
            </div>
            <p className="mt-2 text-[14px]">
              Автоматическая выдача чеков. Поддержка ИП и юрлиц на всех тарифах.
            </p>
          </div>
        </div>
      </div>
    </section>
  );
}
