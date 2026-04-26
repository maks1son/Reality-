'use client';

import { useEffect, useRef, useState } from 'react';
import { useRouter, useSearchParams } from 'next/navigation';

const LINES = [
  'инициализация протокола VEXUM',
  'загрузка финансовых данных',
  'анализ структуры расходов',
  'расчёт точки безубыточности',
  'оценка долговой нагрузки',
  'определение точки невозврата',
  'формирование заключения',
];

const FINAL_LINE = 'готово';

export function AnalyzingClient() {
  const router = useRouter();
  const params = useSearchParams();
  const id = params.get('id');

  const [visibleLines, setVisibleLines] = useState(0);
  const [completed, setCompleted] = useState(false);
  const [errorMsg, setErrorMsg] = useState<string | null>(null);
  const pollingRef = useRef<NodeJS.Timeout | null>(null);

  // Reveal lines one by one
  useEffect(() => {
    if (visibleLines >= LINES.length) return;
    const t = setTimeout(() => setVisibleLines((v) => v + 1), 500);
    return () => clearTimeout(t);
  }, [visibleLines]);

  // Poll status
  useEffect(() => {
    if (!id) return;
    let cancelled = false;

    async function check() {
      if (cancelled) return;
      try {
        const res = await fetch(`/api/diagnostic/${id}`, { cache: 'no-store' });
        if (!res.ok) {
          if (res.status === 404) {
            setErrorMsg('Диагностика не найдена.');
            return;
          }
          throw new Error(String(res.status));
        }
        const data = (await res.json()) as {
          status: string;
          errorMessage?: string | null;
        };
        if (data.status === 'completed') {
          setCompleted(true);
          // small delay to let last line render
          setTimeout(() => router.replace(`/diagnostic/${id}`), 600);
          return;
        }
        if (data.status === 'failed') {
          setErrorMsg(
            data.errorMessage ||
              'Не удалось получить заключение. Попробуйте запустить диагностику ещё раз.',
          );
          return;
        }
      } catch {
        // transient — keep polling
      }
      pollingRef.current = setTimeout(check, 2000);
    }

    pollingRef.current = setTimeout(check, 1500);
    return () => {
      cancelled = true;
      if (pollingRef.current) clearTimeout(pollingRef.current);
    };
  }, [id, router]);

  if (!id) {
    return (
      <div className="min-h-[80vh] flex items-center justify-center px-6">
        <div className="text-center">
          <p className="text-[12px] font-mono uppercase tracking-[0.12em] text-danger">
            // ID не указан
          </p>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-[80vh] bg-bg-blue-subtle flex items-center justify-center px-6 py-16">
      <div className="w-full max-w-2xl">
        <div className="bg-bg-card border border-border p-8 md:p-10">
          <div className="text-[11px] font-mono uppercase tracking-[0.16em] text-text-muted mb-6">
            // VEXUM · session #{id.slice(-6).toUpperCase()}
          </div>
          <pre className="font-mono text-[13px] leading-7 text-bg-blue-deep whitespace-pre-wrap">
            {LINES.slice(0, visibleLines).map((line, i) => (
              <div key={line} className="terminal-line" style={{ animationDelay: `${i * 80}ms` }}>
                <span className="text-bg-blue">&gt;</span> {line}
              </div>
            ))}
            {completed && (
              <div className="terminal-line">
                <span className="text-bg-blue">&gt;</span> {FINAL_LINE}
              </div>
            )}
            {!completed && visibleLines >= LINES.length && (
              <div className="terminal-line">
                <span className="text-bg-blue">&gt;</span>{' '}
                <span className="cursor-blink" />
              </div>
            )}
          </pre>
        </div>

        {errorMsg && (
          <div className="mt-6 border border-danger bg-bg-card p-4 text-[12px] font-mono text-danger">
            {errorMsg}
          </div>
        )}
      </div>
    </div>
  );
}
