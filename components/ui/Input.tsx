import { forwardRef, type InputHTMLAttributes, type TextareaHTMLAttributes, type SelectHTMLAttributes } from 'react';
import { cn } from '@/lib/utils';

interface FieldProps {
  label?: string;
  hint?: string;
  error?: string;
}

export function FieldLabel({ children }: { children: React.ReactNode }) {
  return (
    <label className="block text-[11px] font-mono uppercase tracking-[0.1em] text-text-muted mb-2">
      {children}
    </label>
  );
}

export const Input = forwardRef<
  HTMLInputElement,
  InputHTMLAttributes<HTMLInputElement> & FieldProps
>(function Input({ label, hint, error, className, id, ...rest }, ref) {
  const inputId = id ?? rest.name;
  return (
    <div>
      {label && <FieldLabel>{label}</FieldLabel>}
      <input
        ref={ref}
        id={inputId}
        className={cn(
          'w-full bg-bg-card border border-border px-3 py-2.5 text-[14px] font-sans focus:border-bg-blue-deep outline-none',
          rest.type === 'number' && 'font-mono',
          error && 'border-danger',
          className,
        )}
        {...rest}
      />
      {hint && !error && (
        <p className="mt-1 text-[11px] font-mono text-text-muted">{hint}</p>
      )}
      {error && (
        <p className="mt-1 text-[11px] font-mono text-danger">{error}</p>
      )}
    </div>
  );
});

export const Textarea = forwardRef<
  HTMLTextAreaElement,
  TextareaHTMLAttributes<HTMLTextAreaElement> & FieldProps
>(function Textarea({ label, hint, error, className, id, ...rest }, ref) {
  const inputId = id ?? rest.name;
  return (
    <div>
      {label && <FieldLabel>{label}</FieldLabel>}
      <textarea
        ref={ref}
        id={inputId}
        className={cn(
          'w-full bg-bg-card border border-border px-3 py-2.5 text-[14px] font-sans focus:border-bg-blue-deep outline-none min-h-[120px]',
          error && 'border-danger',
          className,
        )}
        {...rest}
      />
      {hint && !error && (
        <p className="mt-1 text-[11px] font-mono text-text-muted">{hint}</p>
      )}
      {error && (
        <p className="mt-1 text-[11px] font-mono text-danger">{error}</p>
      )}
    </div>
  );
});

export const Select = forwardRef<
  HTMLSelectElement,
  SelectHTMLAttributes<HTMLSelectElement> & FieldProps
>(function Select({ label, hint, error, className, id, children, ...rest }, ref) {
  const inputId = id ?? rest.name;
  return (
    <div>
      {label && <FieldLabel>{label}</FieldLabel>}
      <select
        ref={ref}
        id={inputId}
        className={cn(
          'w-full bg-bg-card border border-border px-3 py-2.5 text-[14px] font-sans focus:border-bg-blue-deep outline-none',
          error && 'border-danger',
          className,
        )}
        {...rest}
      >
        {children}
      </select>
      {hint && !error && (
        <p className="mt-1 text-[11px] font-mono text-text-muted">{hint}</p>
      )}
      {error && (
        <p className="mt-1 text-[11px] font-mono text-danger">{error}</p>
      )}
    </div>
  );
});
