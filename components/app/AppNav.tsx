'use client';

import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { signOut } from 'next-auth/react';
import { Wordmark } from '@/components/Wordmark';
import { cn } from '@/lib/utils';

const NAV_ITEMS = [
  { href: '/dashboard', label: 'ПАНЕЛЬ' },
  { href: '/history', label: 'ИСТОРИЯ' },
  { href: '/settings', label: 'НАСТРОЙКИ' },
];

export function AppNav({ email, plan }: { email: string; plan: string }) {
  const pathname = usePathname();
  return (
    <header className="border-b border-border bg-bg-card">
      <div className="mx-auto max-w-6xl px-6 py-4 flex items-center justify-between">
        <div className="flex items-center gap-10">
          <Wordmark href="/dashboard" />
          <nav className="hidden md:flex items-center gap-8 text-[11px] font-mono uppercase tracking-[0.12em]">
            {NAV_ITEMS.map((item) => {
              const active = pathname === item.href || pathname.startsWith(item.href + '/');
              return (
                <Link
                  key={item.href}
                  href={item.href}
                  className={cn(
                    'transition-colors',
                    active
                      ? 'text-bg-blue-deep'
                      : 'text-text-muted hover:text-bg-blue-deep',
                  )}
                >
                  {item.label}
                </Link>
              );
            })}
          </nav>
        </div>
        <div className="flex items-center gap-4">
          <div className="hidden sm:flex items-center gap-2 text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
            <span>{email}</span>
            <span className="text-bg-blue">·</span>
            <span className="text-bg-blue">{plan}</span>
          </div>
          <button
            onClick={() => signOut({ callbackUrl: '/' })}
            className="text-[11px] font-mono uppercase tracking-[0.12em] text-text-secondary hover:text-bg-blue-deep border border-border px-3 py-2"
          >
            Выйти
          </button>
        </div>
      </div>
    </header>
  );
}
