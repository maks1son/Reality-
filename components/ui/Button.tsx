import { forwardRef, type ButtonHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

type Variant = 'primary' | 'secondary' | 'ghost' | 'danger';

interface ButtonProps extends ButtonHTMLAttributes<HTMLButtonElement> {
  variant?: Variant;
  fullWidth?: boolean;
}

export const Button = forwardRef<HTMLButtonElement, ButtonProps>(
  function Button(
    { variant = 'primary', fullWidth, className, children, ...rest },
    ref,
  ) {
    const base =
      'inline-flex items-center justify-center px-5 py-3 text-[12px] font-mono uppercase tracking-[0.08em] transition-colors disabled:opacity-50 disabled:cursor-not-allowed';
    const variants: Record<Variant, string> = {
      primary:
        'bg-bg-blue-deep text-text-on-blue border border-bg-blue-deep hover:bg-[#2a3a4f]',
      secondary:
        'bg-transparent text-bg-blue-deep border border-bg-blue hover:bg-bg-blue-subtle',
      ghost:
        'bg-transparent text-text-secondary border border-transparent hover:bg-bg-blue-subtle',
      danger:
        'bg-danger text-text-on-blue border border-danger hover:opacity-90',
    };
    return (
      <button
        ref={ref}
        className={cn(base, variants[variant], fullWidth && 'w-full', className)}
        {...rest}
      >
        {children}
      </button>
    );
  },
);
