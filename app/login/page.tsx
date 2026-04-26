import { LoginForm } from './LoginForm';
import { Wordmark } from '@/components/Wordmark';

export const metadata = {
  title: 'Вход — VEXUM',
};

export default function LoginPage({
  searchParams,
}: {
  searchParams: { callbackUrl?: string; error?: string };
}) {
  const hasYandex = !!process.env.YANDEX_CLIENT_ID;
  const hasEmail = !!process.env.EMAIL_SERVER_HOST;

  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-border bg-bg-card">
        <div className="mx-auto max-w-6xl px-6 py-5 flex items-center justify-between">
          <Wordmark />
          <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
            // вход
          </div>
        </div>
      </header>
      <main className="flex-1 flex items-start justify-center py-16">
        <div className="w-full max-w-md px-6">
          <h1 className="font-serif text-bg-blue-deep text-[36px] mb-2">
            Вход в VEXUM
          </h1>
          <p className="text-[14px] text-text-muted mb-8">
            Войдите по одноразовой ссылке на email или через Яндекс.
          </p>
          <div className="bg-bg-card border border-border p-6">
            <LoginForm
              callbackUrl={searchParams.callbackUrl ?? '/dashboard'}
              hasYandex={hasYandex}
              hasEmail={hasEmail}
            />
            {searchParams.error && (
              <p className="mt-4 text-[12px] font-mono text-danger">
                Ошибка входа: {searchParams.error}
              </p>
            )}
          </div>
          <p className="mt-6 text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
            Регистрация происходит автоматически при первом входе.
          </p>
        </div>
      </main>
    </div>
  );
}
