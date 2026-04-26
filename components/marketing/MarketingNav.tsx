import Link from 'next/link';
import { Wordmark } from '@/components/Wordmark';

export function MarketingNav() {
  return (
    <header className="border-b border-border bg-bg-card">
      <div className="mx-auto max-w-6xl px-6 py-5 flex items-center justify-between">
        <Wordmark />
        <nav className="flex items-center gap-8 text-[12px] font-mono uppercase tracking-[0.12em] text-text-secondary">
          <Link href="/pricing" className="hover:text-bg-blue-deep">
            Тарифы
          </Link>
          <Link href="/about" className="hover:text-bg-blue-deep">
            О нас
          </Link>
          <Link
            href="/login"
            className="text-bg-blue-deep border border-bg-blue px-4 py-2 hover:bg-bg-blue-subtle"
          >
            Войти
          </Link>
        </nav>
      </div>
    </header>
  );
}

export function MarketingFooter() {
  return (
    <footer className="border-t border-border bg-bg-card mt-24">
      <div className="mx-auto max-w-6xl px-6 py-8 flex flex-col md:flex-row items-start md:items-center justify-between gap-4 text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
        <div className="flex items-center gap-6">
          <Wordmark className="text-[20px]" />
          <span>// финансовая диагностика бизнеса</span>
        </div>
        <div className="flex items-center gap-6">
          <Link href="/pricing" className="hover:text-bg-blue-deep">
            Тарифы
          </Link>
          <Link href="/about" className="hover:text-bg-blue-deep">
            О нас
          </Link>
          <a href="mailto:hello@vexum.ru" className="hover:text-bg-blue-deep">
            hello@vexum.ru
          </a>
        </div>
      </div>
    </footer>
  );
}
