import { notFound, redirect } from 'next/navigation';
import { getServerSession } from 'next-auth';
import { authOptions } from '@/lib/auth';
import { prisma } from '@/lib/db';
import { Report } from '@/components/diagnostic/Report';
import { ReportActions } from '@/components/diagnostic/ReportActions';
import { reportSchema } from '@/lib/ai/types';

export const dynamic = 'force-dynamic';

export default async function ReportPage({
  params,
}: {
  params: { id: string };
}) {
  const session = await getServerSession(authOptions);
  if (!session?.user) redirect('/login');

  const diag = await prisma.diagnostic.findUnique({
    where: { id: params.id },
  });
  if (!diag || diag.userId !== session.user.id) {
    notFound();
  }

  if (diag.status !== 'completed' || !diag.reportJson) {
    redirect(`/diagnostic/analyzing?id=${diag.id}`);
  }

  const parsed = reportSchema.safeParse(diag.reportJson);
  if (!parsed.success) {
    return (
      <div className="mx-auto max-w-3xl px-6 py-20">
        <div className="border border-danger bg-bg-card p-6">
          <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-danger mb-2">
            // ошибка отчёта
          </div>
          <p className="text-[14px]">
            Не удалось распознать структуру отчёта. Попробуйте запустить
            диагностику ещё раз.
          </p>
        </div>
      </div>
    );
  }

  return (
    <>
      <Report
        id={diag.id}
        createdAt={diag.createdAt}
        companyName={diag.companyName}
        report={parsed.data}
      />
      <ReportActions id={diag.id} />
    </>
  );
}
