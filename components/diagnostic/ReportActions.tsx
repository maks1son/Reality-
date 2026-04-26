'use client';

import Link from 'next/link';
import { Button } from '@/components/ui/Button';

export function ReportActions({ id }: { id: string }) {
  async function handleShare() {
    const url = `${window.location.origin}/diagnostic/${id}`;
    if (navigator.share) {
      try {
        await navigator.share({ title: 'VEXUM · отчёт', url });
        return;
      } catch {
        // user cancelled — fallthrough
      }
    }
    try {
      await navigator.clipboard.writeText(url);
      alert('Ссылка скопирована');
    } catch {
      // ignore
    }
  }

  function handlePdf() {
    window.print();
  }

  return (
    <div className="mx-auto max-w-5xl px-6 pb-16 flex flex-wrap items-center justify-between gap-4 print:hidden">
      <div className="flex flex-wrap items-center gap-3">
        <Button variant="secondary" type="button" onClick={handlePdf}>
          Скачать PDF
        </Button>
        <Button variant="secondary" type="button" onClick={handleShare}>
          Поделиться
        </Button>
      </div>
      <Link
        href="/diagnostic/new"
        className="inline-flex items-center bg-bg-blue-deep text-text-on-blue px-5 py-3 text-[12px] font-mono uppercase tracking-[0.1em] hover:bg-[#2a3a4f]"
      >
        Новая диагностика →
      </Link>
    </div>
  );
}
