import Link from 'next/link';
import { cn } from '@/lib/utils';

export function Wordmark({
  className,
  href = '/',
}: {
  className?: string;
  href?: string;
}) {
  return (
    <Link
      href={href}
      className={cn(
        'font-serif text-[26px] tracking-[0.04em] text-bg-blue-deep select-none',
        className,
      )}
    >
      VEXUM
    </Link>
  );
}
