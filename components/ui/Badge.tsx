import type { HTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Tone = 'critical' | 'danger' | 'warning' | 'info' | 'success' | 'muted';

interface BadgeProps extends HTMLAttributes<HTMLSpanElement> {
  tone?: Tone;
}

export function Badge({ tone = 'info', className, ...rest }: BadgeProps) {
  const tones: Record<Tone, string> = {
    critical: 'bg-danger text-text-on-blue',
    danger: 'bg-[#F4DEDE] text-danger',
    warning: 'bg-[#F2EAD0] text-warning',
    info: 'bg-bg-blue-subtle text-bg-blue-deep',
    success: 'bg-[#DCE7DF] text-success',
    muted: 'bg-bg-blue-subtle text-text-muted',
  };
  return (
    <span
      className={cn(
        'inline-flex items-center px-2 py-0.5 text-[10px] font-mono uppercase tracking-[0.12em]',
        tones[tone],
        className,
      )}
      {...rest}
    />
  );
}

export function StatusDot({
  status,
  className,
}: {
  status: 'red' | 'amber' | 'green';
  className?: string;
}) {
  const colors = {
    red: 'bg-danger',
    amber: 'bg-warning',
    green: 'bg-success',
  } as const;
  return (
    <span
      className={cn('inline-block w-2 h-2', colors[status], className)}
      aria-hidden
    />
  );
}
