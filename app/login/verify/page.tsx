import { Wordmark } from '@/components/Wordmark';

export const metadata = {
  title: 'Проверьте почту — VEXUM',
};

export default function VerifyPage() {
  return (
    <div className="min-h-screen flex flex-col">
      <header className="border-b border-border bg-bg-card">
        <div className="mx-auto max-w-6xl px-6 py-5 flex items-center justify-between">
          <Wordmark />
          <div className="text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
            // ожидание подтверждения
          </div>
        </div>
      </header>
      <main className="flex-1 flex items-center justify-center px-6">
        <div className="max-w-md text-center">
          <h1 className="font-serif text-bg-blue-deep text-[36px]">
            Проверьте почту
          </h1>
          <p className="mt-4 text-[14px] text-text-primary">
            Мы отправили вам ссылку для входа. Откройте её на этом устройстве.
            Срок действия ссылки — 24 часа.
          </p>
          <p className="mt-8 text-[11px] font-mono uppercase tracking-[0.12em] text-text-muted">
            Письмо не пришло? Проверьте «Спам» или попробуйте снова через 5 минут.
          </p>
        </div>
      </main>
    </div>
  );
}
