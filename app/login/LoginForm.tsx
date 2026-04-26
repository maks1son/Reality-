'use client';

import { useState } from 'react';
import { signIn } from 'next-auth/react';
import { Button } from '@/components/ui/Button';
import { Input } from '@/components/ui/Input';

export function LoginForm({
  callbackUrl,
  hasYandex,
  hasEmail,
}: {
  callbackUrl: string;
  hasYandex: boolean;
  hasEmail: boolean;
}) {
  const [email, setEmail] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function handleEmail(e: React.FormEvent) {
    e.preventDefault();
    setError(null);
    if (!email || !email.includes('@')) {
      setError('Введите корректный email');
      return;
    }
    setSubmitting(true);
    try {
      await signIn('email', { email, callbackUrl, redirect: true });
    } catch {
      setError('Не удалось отправить письмо. Попробуйте позже.');
      setSubmitting(false);
    }
  }

  return (
    <div className="space-y-6">
      {hasEmail ? (
        <form onSubmit={handleEmail} className="space-y-4">
          <Input
            label="Email"
            type="email"
            name="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            placeholder="you@company.ru"
            autoComplete="email"
            required
            error={error ?? undefined}
          />
          <Button type="submit" fullWidth disabled={submitting}>
            {submitting ? 'Отправка…' : 'Прислать ссылку →'}
          </Button>
        </form>
      ) : (
        <div className="text-[12px] font-mono uppercase tracking-[0.1em] text-text-muted border border-dashed border-border p-4">
          // SMTP не настроен. Заполните EMAIL_SERVER_* в .env
        </div>
      )}

      {hasYandex && (
        <>
          <div className="flex items-center gap-3">
            <div className="flex-1 border-t border-border" />
            <div className="text-[10px] font-mono uppercase tracking-[0.16em] text-text-muted">
              или
            </div>
            <div className="flex-1 border-t border-border" />
          </div>
          <Button
            variant="secondary"
            fullWidth
            type="button"
            onClick={() => signIn('yandex', { callbackUrl })}
          >
            Войти через Яндекс
          </Button>
        </>
      )}

      {!hasYandex && !hasEmail && (
        <div className="text-[12px] font-mono uppercase tracking-[0.1em] text-danger border border-danger p-4">
          // ни один провайдер аутентификации не настроен
        </div>
      )}
    </div>
  );
}
