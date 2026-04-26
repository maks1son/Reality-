import Link from 'next/link';
import { Wordmark } from '@/components/Wordmark';

export default function NotFound() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-border bg-bg-card">
        <div className="mx-auto max-w-6xl px-6 py-5">
          <Wordmark />
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center px-6">
        <div className="text-center">
          <div className="font-mono text-[11px] uppercase tracking-[0.16em] text-text-muted">
            // 404
          </div>
          <h1 className="mt-3 font-serif text-bg-blue-deep text-[42px]">
            Страница не найдена
          </h1>
          <p className="mt-3 text-[14px] text-text-muted">
            Возможно, она была перемещена или никогда не существовала.
          </p>
          <Link
            href="/"
            className="mt-8 inline-flex items-center bg-bg-blue-deep text-text-on-blue px-5 py-3 text-[12px] font-mono uppercase tracking-[0.1em] hover:bg-[#2a3a4f]"
          >
            На главную →
          </Link>
        </div>
      </main>
    </div>
  );
}
