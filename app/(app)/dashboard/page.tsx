import Link from 'next/link';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { StatusDot, Badge } from '@/components/ui/Badge';
import { formatDate, shortId } from '@/lib/utils';

export const dynamic = 'force-dynamic';

const SEVERITY_TO_DOT: Record<string, 'red' | 'amber' | 'green'> = {
  critical: 'red',
  mixed: 'amber',
  stable: 'green',
};

export default async function DashboardPage() {
  const session = await getServerSession(authOptions);
  const userId = session!.user.id;

  const recent = await prisma.diagnostic.findMany({
    where: { userId },
    orderBy: { createdAt: 'desc' },
    take: 8,
  });

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="text-[12px] font-mono uppercase tracking-[0.16em] text-text-secondary">
        // панель
      </div>
      <h1 className="mt-2 font-serif text-bg-blue-deep text-[36px]">
        Добро пожаловать
      </h1>

      <div className="mt-10 bg-bg-blue-subtle border border-border p-10 text-center">
        <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-text-secondary">
          // новая диагностика
        </div>
        <div className="mt-4 font-serif text-bg-blue-deep text-[28px]">
          Запустить новую диагностику
        </div>
        <p className="mt-3 text-[14px] text-text-primary max-w-md mx-auto">
          5 минут на ввод данных, 30 секунд на анализ, отчёт навсегда в истории.
        </p>
        <Link
          href="/diagnostic/new"
          className="mt-6 inline-flex items-center bg-bg-blue-deep text-text-on-blue px-7 py-4 text-[12px] font-mono uppercase tracking-[0.12em] hover:bg-[#2a3a4f]"
        >
          Начать →
        </Link>
      </div>

      <div className="mt-16">
        <div className="flex items-end justify-between border-b border-border pb-4">
          <div>
            <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-text-secondary">
              // последние диагностики
            </div>
            <h2 className="mt-1 font-serif text-bg-blue-deep text-[24px]">
              История
            </h2>
          </div>
          <Link
            href="/history"
            className="text-[11px] font-mono uppercase tracking-[0.12em] text-text-secondary hover:text-bg-blue-deep"
          >
            Все →
          </Link>
        </div>

        {recent.length === 0 ? (
          <div className="mt-10 border border-dashed border-border bg-bg-card p-10 text-center">
            <p className="text-[14px] text-text-muted font-mono uppercase tracking-[0.12em]">
              // здесь пока пусто
            </p>
          </div>
        ) : (
          <ul className="mt-6 divide-y divide-border border border-border bg-bg-card">
            {recent.map((d) => {
              const severity =
                d.status === 'completed' && d.reportJson
                  ? ((d.reportJson as { verdictSeverity?: string })
                      .verdictSeverity ?? 'mixed')
                  : 'mixed';
              const dot = SEVERITY_TO_DOT[severity] ?? 'amber';
              return (
                <li key={d.id}>
                  <Link
                    href={
                      d.status === 'completed'
                        ? `/diagnostic/${d.id}`
                        : `/diagnostic/analyzing?id=${d.id}`
                    }
                    className="flex items-center gap-4 px-5 py-4 hover:bg-bg-blue-subtle transition-colors"
                  >
                    <StatusDot status={dot} />
                    <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-text-muted w-20">
                      №{shortId(d.id)}
                    </div>
                    <div className="flex-1 truncate text-[14px]">
                      {d.companyName}
                    </div>
                    <div className="font-mono text-[11px] uppercase tracking-[0.1em] text-text-muted">
                      {formatDate(d.createdAt)}
                    </div>
                    {d.status === 'processing' && <Badge tone="info">Анализ</Badge>}
                    {d.status === 'failed' && <Badge tone="danger">Ошибка</Badge>}
                  </Link>
                </li>
              );
            })}
          </ul>
        )}
      </div>
    </div>
  );
}
