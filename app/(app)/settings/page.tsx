import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { formatDate } from '@/lib/utils';
import { TIERS } from '@/components/marketing/PricingTiers';
import { PlanFormClient } from './PlanFormClient';

export const dynamic = 'force-dynamic';

const PLAN_LABEL: Record<string, string> = {
  FREE: 'Free',
  MONTHLY: 'Месячный',
  YEARLY: 'Годовой',
  PREMIUM: 'Премиум',
};

export default async function SettingsPage() {
  const session = await getServerSession(authOptions);
  const userId = session!.user.id;

  const user = await prisma.user.findUnique({
    where: { id: userId },
    select: { plan: true, email: true, name: true, createdAt: true },
  });
  const subs = await prisma.subscription.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 20,
  });

  return (
    <div className="mx-auto max-w-4xl px-6 py-12">
      <div className="text-[12px] font-mono uppercase tracking-[0.16em] text-text-secondary">
        // настройки
      </div>
      <h1 className="mt-2 font-serif text-bg-blue-deep text-[36px]">
        Аккаунт
      </h1>

      {/* Account info */}
      <section className="mt-10">
        <SectionHeader>// учётная запись</SectionHeader>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border border border-border bg-bg-card">
          <Field label="Email" value={user?.email ?? '—'} />
          <Field label="Имя" value={user?.name ?? '—'} />
          <Field
            label="Регистрация"
            value={user ? formatDate(user.createdAt) : '—'}
          />
        </div>
      </section>

      {/* Plan */}
      <section className="mt-12">
        <SectionHeader>// тариф</SectionHeader>
        <div className="mt-3 border border-border bg-bg-card p-6 flex flex-wrap items-end justify-between gap-4">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-text-muted">
              Текущий тариф
            </div>
            <div className="mt-2 font-mono text-[28px] text-bg-blue-deep">
              {PLAN_LABEL[user?.plan ?? 'FREE']}
            </div>
          </div>
          <PlanForm currentPlan={user?.plan ?? 'FREE'} />
        </div>
      </section>

      {/* Billing history */}
      <section className="mt-12">
        <SectionHeader>// история платежей</SectionHeader>
        {subs.length === 0 ? (
          <div className="mt-3 border border-dashed border-border bg-bg-card p-8 text-center text-[12px] font-mono uppercase tracking-[0.12em] text-text-muted">
            // платежей пока нет
          </div>
        ) : (
          <div className="mt-3 border border-border bg-bg-card">
            <ul className="divide-y divide-border">
              {subs.map((s) => (
                <li
                  key={s.id}
                  className="grid grid-cols-12 px-5 py-3 items-center text-[13px]"
                >
                  <div className="col-span-3 font-mono text-[11px] uppercase tracking-[0.12em] text-text-muted">
                    {formatDate(s.startDate)}
                  </div>
                  <div className="col-span-3 font-mono">
                    {PLAN_LABEL[s.plan]}
                  </div>
                  <div className="col-span-3 font-mono text-[11px] uppercase tracking-[0.12em] text-text-muted">
                    до {formatDate(s.endDate)}
                  </div>
                  <div className="col-span-3 text-right font-mono text-[11px] uppercase tracking-[0.12em]">
                    {s.status}
                  </div>
                </li>
              ))}
            </ul>
          </div>
        )}
      </section>

      {/* Integrations */}
      <section className="mt-12">
        <SectionHeader>// интеграции</SectionHeader>
        <div className="mt-3 grid grid-cols-1 md:grid-cols-2 gap-4">
          <Placeholder
            title="Telegram bot"
            body="Получайте отчёты в Telegram. Скоро."
          />
          <Placeholder
            title="API ключ для B2B-партнёров"
            body="Эндпоинт для встраивания диагностики в свой продукт. Скоро."
            keyLine="vxm_•••••••••••••••••• (premium only)"
          />
        </div>
      </section>
    </div>
  );
}

function SectionHeader({ children }: { children: React.ReactNode }) {
  return (
    <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-bg-blue">
      {children}
    </div>
  );
}

function Field({ label, value }: { label: string; value: string }) {
  return (
    <div className="px-5 py-4">
      <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-text-muted">
        {label}
      </div>
      <div className="mt-1 text-[14px] font-mono break-all">{value}</div>
    </div>
  );
}

function Placeholder({
  title,
  body,
  keyLine,
}: {
  title: string;
  body: string;
  keyLine?: string;
}) {
  return (
    <div className="border border-dashed border-border bg-bg-card p-6">
      <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
        {title}
      </div>
      <p className="mt-2 text-[13px]">{body}</p>
      {keyLine && (
        <div className="mt-3 font-mono text-[11px] text-text-muted bg-bg-blue-subtle px-3 py-2 break-all">
          {keyLine}
        </div>
      )}
    </div>
  );
}

function PlanForm({ currentPlan }: { currentPlan: string }) {
  // simple GET-form submitting to a stub endpoint
  const upgradable = TIERS.filter((t) => t.id !== 'FREE' && t.id !== currentPlan);
  if (upgradable.length === 0) {
    return (
      <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
        // тариф активен
      </div>
    );
  }
  return <PlanFormClient plans={upgradable.map((t) => t.id)} />;
}
