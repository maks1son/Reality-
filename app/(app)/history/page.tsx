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

const SEVERITY_LABEL: Record<string, string> = {
  critical: 'Критичное',
  mixed: 'Смешанное',
  stable: 'Стабильное',
};

export default async function HistoryPage({
  searchParams,
}: {
  searchParams: { severity?: string; from?: string; to?: string };
}) {
  const session = await getServerSession(authOptions);
  const userId = session!.user.id;

  const where: {
    userId: string;
    createdAt?: { gte?: Date; lte?: Date };
  } = { userId };

  if (searchParams.from || searchParams.to) {
    where.createdAt = {};
    if (searchParams.from) {
      const d = new Date(searchParams.from);
      if (!Number.isNaN(d.getTime())) where.createdAt.gte = d;
    }
    if (searchParams.to) {
      const d = new Date(searchParams.to);
      if (!Number.isNaN(d.getTime())) {
        d.setHours(23, 59, 59, 999);
        where.createdAt.lte = d;
      }
    }
  }

  const all = await prisma.diagnostic.findMany({
    where,
    orderBy: { createdAt: 'desc' },
    take: 200,
  });

  const filtered = searchParams.severity
    ? all.filter(
        (d) =>
          d.status === 'completed' &&
          (d.reportJson as { verdictSeverity?: string })?.verdictSeverity ===
            searchParams.severity,
      )
    : all;

  return (
    <div className="mx-auto max-w-5xl px-6 py-12">
      <div className="text-[12px] font-mono uppercase tracking-[0.16em] text-text-secondary">
        // история
      </div>
      <h1 className="mt-2 font-serif text-bg-blue-deep text-[36px]">
        Все диагностики
      </h1>

      <form className="mt-8 flex flex-wrap items-end gap-4 border border-border bg-bg-card p-4">
        <div>
          <label className="block text-[10px] font-mono uppercase tracking-[0.12em] text-text-muted mb-1">
            от
          </label>
          <input
            type="date"
            name="from"
            defaultValue={searchParams.from ?? ''}
            className="border border-border bg-bg-card px-3 py-2 text-[13px] font-mono"
          />
        </div>
        <div>
          <label className="block text-[10px] font-mono uppercase tracking-[0.12em] text-text-muted mb-1">
            до
          </label>
          <input
            type="date"
            name="to"
            defaultValue={searchParams.to ?? ''}
            className="border border-border bg-bg-card px-3 py-2 text-[13px] font-mono"
          />
        </div>
        <div>
          <label className="block text-[10px] font-mono uppercase tracking-[0.12em] text-text-muted mb-1">
            тяжесть
          </label>
          <select
            name="severity"
            defaultValue={searchParams.severity ?? ''}
            className="border border-border bg-bg-card px-3 py-2 text-[13px] font-mono"
          >
            <option value="">любая</option>
            <option value="critical">Критичное</option>
            <option value="mixed">Смешанное</option>
            <option value="stable">Стабильное</option>
          </select>
        </div>
        <button
          type="submit"
          className="bg-bg-blue-deep text-text-on-blue px-5 py-2.5 text-[11px] font-mono uppercase tracking-[0.12em] hover:bg-[#2a3a4f]"
        >
          Применить
        </button>
        <Link
          href="/history"
          className="text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted hover:text-bg-blue-deep px-3 py-2"
        >
          Сбросить
        </Link>
      </form>

      <div className="mt-8 border border-border bg-bg-card">
        <div className="grid grid-cols-12 px-5 py-3 text-[10px] font-mono uppercase tracking-[0.12em] text-text-muted border-b border-border">
          <div className="col-span-1">№</div>
          <div className="col-span-4">Компания</div>
          <div className="col-span-3">Сфера</div>
          <div className="col-span-2">Вердикт</div>
          <div className="col-span-2 text-right">Дата</div>
        </div>
        {filtered.length === 0 ? (
          <div className="px-5 py-12 text-center text-[12px] font-mono uppercase tracking-[0.12em] text-text-muted">
            // ничего не найдено
          </div>
        ) : (
          <ul className="divide-y divide-border">
            {filtered.map((d) => {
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
                    className="grid grid-cols-12 px-5 py-4 hover:bg-bg-blue-subtle items-center"
                  >
                    <div className="col-span-1 font-mono text-[11px] uppercase tracking-[0.1em] text-text-muted">
                      {shortId(d.id)}
                    </div>
                    <div className="col-span-4 truncate text-[14px]">
                      {d.companyName}
                    </div>
                    <div className="col-span-3 text-[12px] text-text-muted truncate">
                      {d.industry}
                    </div>
                    <div className="col-span-2 flex items-center gap-2">
                      <StatusDot status={dot} />
                      {d.status === 'completed' ? (
                        <span className="text-[12px] font-mono">
                          {SEVERITY_LABEL[severity] ?? '—'}
                        </span>
                      ) : d.status === 'failed' ? (
                        <Badge tone="danger">Ошибка</Badge>
                      ) : (
                        <Badge tone="info">Анализ</Badge>
                      )}
                    </div>
                    <div className="col-span-2 text-right font-mono text-[11px] uppercase tracking-[0.1em] text-text-muted">
                      {formatDate(d.createdAt)}
                    </div>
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
