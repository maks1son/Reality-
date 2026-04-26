import { StatusDot, Badge } from '@/components/ui/Badge';
import { formatDate, formatNumber, shortId } from '@/lib/utils';
import type { DiagnosticReport } from '@/lib/ai/types';

const SEVERITY_COLORS = {
  critical: 'text-danger',
  mixed: 'text-bg-blue-deep',
  stable: 'text-bg-blue-deep',
} as const;

export function Report({
  id,
  createdAt,
  companyName,
  report,
}: {
  id: string;
  createdAt: Date | string;
  companyName: string;
  report: DiagnosticReport;
}) {
  const verdictColor = SEVERITY_COLORS[report.verdictSeverity];

  return (
    <article className="mx-auto max-w-5xl px-6 py-12">
      {/* Header strip */}
      <div className="flex items-center justify-between text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
        <div>// VEXUM · клинический финансовый анализ</div>
        <div>
          №{shortId(id)} · {formatDate(createdAt)}
        </div>
      </div>
      <div className="mt-3 border-t border-border" />

      {/* Company line */}
      <div className="mt-6 text-[12px] font-mono uppercase tracking-[0.12em] text-text-secondary">
        // объект диагностики
      </div>
      <div className="mt-1 text-[20px] font-serif text-bg-blue-deep">
        {companyName}
      </div>

      {/* Verdict */}
      <section className="mt-12">
        <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-bg-blue mb-4">
          // вердикт
        </div>
        <p
          className={`font-serif text-[28px] md:text-[40px] leading-[1.2] ${verdictColor}`}
        >
          {report.verdict}
        </p>
        <div className="mt-4">
          <Badge
            tone={
              report.verdictSeverity === 'critical'
                ? 'critical'
                : report.verdictSeverity === 'stable'
                  ? 'success'
                  : 'warning'
            }
          >
            {report.verdictSeverity === 'critical'
              ? 'критическое состояние'
              : report.verdictSeverity === 'stable'
                ? 'стабильное состояние'
                : 'смешанное состояние'}
          </Badge>
        </div>
      </section>

      {/* Metrics */}
      <section className="mt-16">
        <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-bg-blue mb-6">
          // метрики
        </div>
        <div className="grid grid-cols-2 lg:grid-cols-4 divide-y lg:divide-y-0 lg:divide-x divide-border border-y border-border">
          {report.metrics.map((m) => (
            <div key={m.label} className="px-6 py-6">
              <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-text-muted">
                {m.label}
              </div>
              <div className="mt-3 flex items-baseline gap-2">
                <div className="font-mono text-[28px] text-bg-blue-deep leading-none">
                  {formatNumber(m.value)}
                </div>
                <div className="font-mono text-[12px] text-text-muted">
                  {m.unit}
                </div>
                <StatusDot status={m.status} className="ml-2" />
              </div>
            </div>
          ))}
        </div>
      </section>

      {/* Pathologies */}
      <section className="mt-16">
        <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-bg-blue mb-6">
          // патологии
        </div>
        <ol className="space-y-4">
          {report.pathologies.map((p, i) => {
            const tone =
              p.severity === 'КРИТИЧНО'
                ? 'critical'
                : p.severity === 'ОПАСНО'
                  ? 'warning'
                  : 'info';
            return (
              <li key={i} className="flex items-start gap-4">
                <div className="font-mono text-[11px] uppercase tracking-[0.12em] text-text-muted w-6 pt-0.5">
                  {String(i + 1).padStart(2, '0')}
                </div>
                <div className="flex-1">
                  <Badge tone={tone}>{p.severity}</Badge>
                  <p className="mt-2 text-[15px] leading-relaxed text-text-primary">
                    {p.text}
                  </p>
                </div>
              </li>
            );
          })}
        </ol>
      </section>

      {/* Scenarios */}
      <section className="mt-16">
        <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-bg-blue mb-6">
          // сценарии
        </div>
        <div className="grid grid-cols-1 md:grid-cols-3 divide-y md:divide-y-0 md:divide-x divide-border border-y border-border">
          {(['optimistic', 'realistic', 'pessimistic'] as const).map((key) => {
            const headers: Record<typeof key, string> = {
              optimistic: 'ОПТИМИСТИЧНЫЙ',
              realistic: 'РЕАЛИСТИЧНЫЙ',
              pessimistic: 'ПЕССИМИСТИЧНЫЙ',
            };
            const data = report.scenarios[key];
            return (
              <div key={key} className="px-6 py-8">
                <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-bg-blue">
                  {headers[key]}
                </div>
                <div className="mt-6 space-y-5">
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-text-muted">
                      3 МЕСЯЦА
                    </div>
                    <p className="mt-1 text-[14px] leading-relaxed">
                      {data.m3}
                    </p>
                  </div>
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-text-muted">
                      6 МЕСЯЦЕВ
                    </div>
                    <p className="mt-1 text-[14px] leading-relaxed">
                      {data.m6}
                    </p>
                  </div>
                  <div>
                    <div className="text-[10px] font-mono uppercase tracking-[0.12em] text-text-muted">
                      12 МЕСЯЦЕВ
                    </div>
                    <p className="mt-1 text-[14px] leading-relaxed">
                      {data.m12}
                    </p>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </section>

      {/* Prescriptions */}
      <section className="mt-16">
        <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-bg-blue mb-6">
          // предписания
        </div>
        <ol className="space-y-5">
          {report.prescriptions.map((p, i) => (
            <li key={i} className="flex items-start gap-5">
              <span className="font-serif text-[28px] text-bg-blue leading-none">
                {i + 1}
              </span>
              <p className="text-[15px] leading-relaxed text-text-primary pt-1">
                {p}
              </p>
            </li>
          ))}
        </ol>
      </section>

      {/* Footer disclaimer */}
      <div className="mt-20 pt-6 border-t border-border text-[10px] font-mono uppercase tracking-[0.12em] text-text-muted leading-relaxed">
        // данный отчёт сформирован автоматически на основе предоставленных вами
        данных и не является инвестиционной или юридической рекомендацией. ·
        VEXUM v0.1
      </div>
    </article>
  );
}
